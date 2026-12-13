# SPDX-License-Identifier: Apache-2.0
#
# Nemotron-3 diarization inference runtime: the Nemotron-3-Diarization.nemo checkpoint reader, the 16 kHz log-Mel
# front end, the streaming Sortformer model (RoPE Transformer encoder, subpixel-upsampled speaker head, speaker
# cache) and the official "probability > 0.5" post-processing.
#
# This file is a modified version of code from:
#   - NVIDIA NeMo Speech, commit cf724ac337d1ebc7d0dda1e23fb80916f52927a5.
#     Copyright (c) NVIDIA CORPORATION & AFFILIATES. All rights reserved. Licensed under the Apache License 2.0.
#   - Hugging Face Transformers: the Nemotron-3 diarization model (introduced in
#     8f080cb5aa480f794283c6e8618f917cc9a6506d, audited at c8b81b63232be35ab1774dd3cabbf499d8b9808f) and the shared
#     Nemotron feature extractor (2df80c4f5863192f1d4cc698bd4f1e1d254e14ba).
#     Copyright The HuggingFace Inc. team. All rights reserved. Licensed under the Apache License 2.0.
#
# Modified by NexusTools: rewritten as one inference-only module fixed to this checkpoint (hyper-parameters are
# constants, no configuration objects, no training code); the model reads its weights from ordinary torch modules
# so ComfyUI's model management can load and offload it; the input is an already decoded waveform tensor instead
# of a file; no NeMo, Transformers, Lightning or lhotse import.
#
# Licensed under the Apache License, Version 2.0 (the "License"); you may not use this file except in compliance
# with the License. You may obtain a copy of the License at
#
#     http://www.apache.org/licenses/LICENSE-2.0
#
# Unless required by applicable law or agreed to in writing, software distributed under the License is distributed
# on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. See the License for
# the specific language governing permissions and limitations under the License.
#
# The log-Mel front end derives from NeMo preprocessing code that carries this notice:
#
#     Copyright (c) 2018 Ryan Leary
#
#     Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
#     documentation files (the "Software"), to deal in the Software without restriction, including without
#     limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the
#     Software, and to permit persons to whom the Software is furnished to do so, subject to the following
#     conditions:
#
#     The above copyright notice and this permission notice shall be included in all copies or substantial
#     portions of the Software.
#
#     THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED
#     TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL
#     THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF
#     CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
#     DEALINGS IN THE SOFTWARE.
#
#     This file contains code artifacts adapted from https://github.com/ryanleary/patter
#
# The attention code derives from NeMo code that carries this notice:
#
#     Copyright 2017 Johns Hopkins University (Shinji Watanabe)
#     Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0).
#     Part of this code is adopted from https://github.com/espnet/espnet

import io
import math
import tarfile
from dataclasses import dataclass

import torch
import torch.nn.functional as F
import torchaudio.functional

from .diarization_common import progress_bar

# --- checkpoint ---------------------------------------------------------------------

CONFIG_MEMBER = "model_config.yaml"
WEIGHTS_MEMBER = "model_weights.ckpt"
WINDOW = "preprocessor.featurizer.window"
FILTERBANK = "preprocessor.featurizer.fb"

# Present in the checkpoint, never used for inference.
IGNORED_TENSORS = {
    "sortformer_modules.hidden_to_spks.weight": "legacy two-frame speaker head",
    "sortformer_modules.hidden_to_spks.bias": "legacy two-frame speaker head",
    "sortformer_modules.activity_head.0.weight": "auxiliary activity-loss head used only during training",
    "sortformer_modules.activity_head.0.bias": "auxiliary activity-loss head used only during training",
    "sortformer_modules.activity_head.1.weight": "auxiliary activity-loss head used only during training",
    "sortformer_modules.activity_head.1.bias": "auxiliary activity-loss head used only during training",
}

# --- front end ----------------------------------------------------------------------

SAMPLE_RATE = 16_000
HOP_LENGTH = 160
WIN_LENGTH = 400
N_FFT = 512
N_MELS = 128
PREEMPH = 0.97
LOG_GUARD = 2**-24
PREPROCESSOR_PAD_TO = 16
FRAME_SECONDS = HOP_LENGTH / SAMPLE_RATE

# --- model --------------------------------------------------------------------------

D_MODEL = 512
N_HEADS = 8
HEAD_DIM = 64
N_LAYERS = 31
FFN_DIM = 2048
TF_DIM = 192
N_SPEAKERS = 8
STACK_FACTOR = 8
UPSAMPLE_FACTOR = 8
CHUNK_FRAMES = 264
CACHE_FRAMES = 264
PRED_SCORE_THRESHOLD = 0.25
SCORES_BOOST_LATEST = 0.05
SILENCE_FRAMES_PER_SPEAKER = 1
STRONG_BOOST_RATE = 0.75
WEAK_BOOST_RATE = 1.5
MIN_POS_SCORES_RATE = 0.5
MAX_INDEX = 99999

SPEECH_THRESHOLD = 0.5


def required_tensor_names() -> set[str]:
    names = {
        WINDOW,
        FILTERBANK,
        "encoder.pre_encode.proj.weight",
        "encoder.embed_norm.weight",
        "encoder.embed_norm.bias",
        "encoder.final_norm.weight",
        "encoder.final_norm.bias",
        "sortformer_modules.learnable_sil_emb",
        "sortformer_modules.first_hidden_to_hidden.weight",
        "sortformer_modules.first_hidden_to_hidden.bias",
        "sortformer_modules.single_hidden_to_spks.weight",
        "sortformer_modules.single_hidden_to_spks.bias",
        "sortformer_modules.encoder_proj.weight",
        "sortformer_modules.encoder_proj.bias",
        "sortformer_modules.subpixel_upsample.weight",
        "sortformer_modules.subpixel_upsample.bias",
    }
    for layer in range(N_LAYERS):
        prefix = f"encoder.layers.{layer}"
        names.update(
            {
                f"{prefix}.norm1.weight",
                f"{prefix}.norm1.bias",
                f"{prefix}.attn.w_qkv.weight",
                f"{prefix}.attn.out_proj.weight",
                f"{prefix}.attn.out_proj.bias",
                f"{prefix}.norm2.weight",
                f"{prefix}.norm2.bias",
                f"{prefix}.ffn.net.0.weight",
                f"{prefix}.ffn.net.0.bias",
                f"{prefix}.ffn.net.3.weight",
                f"{prefix}.ffn.net.3.bias",
            }
        )
    return names


def validate_state_dict(state_dict: dict[str, torch.Tensor]) -> None:
    """Every tensor must be one this runtime uses or one it knowingly ignores; anything else is another checkpoint."""
    required = required_tensor_names()
    present = set(state_dict)
    missing = required - present
    unclassified = present - required - IGNORED_TENSORS.keys()
    missing_ignored = IGNORED_TENSORS.keys() - present
    if missing:
        raise ValueError(f"missing required tensors: {sorted(missing)}")
    if unclassified:
        raise ValueError(f"unclassified checkpoint tensors: {sorted(unclassified)}")
    if missing_ignored:
        raise ValueError(f"expected checkpoint tensors absent: {sorted(missing_ignored)}")


def load_checkpoint(path: str) -> dict[str, torch.Tensor]:
    """The validated CPU state dict of a Nemotron-3-Diarization .nemo archive, read in memory (nothing is extracted)."""
    with tarfile.open(path, mode="r:*") as archive:
        members = {member.name: member for member in archive.getmembers() if member.isfile()}
        missing_members = {CONFIG_MEMBER, WEIGHTS_MEMBER} - members.keys()
        if missing_members:
            raise ValueError(f"missing checkpoint members: {sorted(missing_members)}")
        weights_file = archive.extractfile(members[WEIGHTS_MEMBER])
        state = torch.load(io.BytesIO(weights_file.read()), map_location="cpu", weights_only=True)
    if not isinstance(state, dict) or not all(isinstance(value, torch.Tensor) for value in state.values()):
        raise TypeError("model_weights.ckpt did not contain a tensor state_dict")
    validate_state_dict(state)
    return state


# --- front end ----------------------------------------------------------------------

def prepare_waveform(waveform: torch.Tensor, sample_rate: int) -> torch.Tensor:
    """[channels, samples] or [samples] at any rate -> mono float32 16 kHz on the CPU."""
    if waveform.ndim == 2:
        waveform = waveform.mean(dim=0)
    if waveform.ndim != 1:
        raise ValueError(f"expected a [channels, samples] or mono waveform, got shape {tuple(waveform.shape)}")
    waveform = waveform.to(dtype=torch.float32, device="cpu")
    if sample_rate != SAMPLE_RATE:
        waveform = torchaudio.functional.resample(waveform, sample_rate, SAMPLE_RATE)
    return waveform


def extract_log_mel(waveform: torch.Tensor, window: torch.Tensor, filterbank: torch.Tensor) -> tuple[torch.Tensor, int]:
    """[128, frames padded to a multiple of 16] log-Mel features and the number of valid frames."""
    signal_length = waveform.numel()
    emphasized = torch.cat((waveform[:1], waveform[1:] - PREEMPH * waveform[:-1]))
    spectrum = torch.stft(
        emphasized,
        n_fft=N_FFT,
        hop_length=HOP_LENGTH,
        win_length=WIN_LENGTH,
        window=window.float(),
        center=True,
        pad_mode="constant",
        return_complex=True,
    )
    power = spectrum.abs().pow(2)
    mel = torch.matmul(filterbank.float().squeeze(0), power)
    features = torch.log(mel + LOG_GUARD)

    valid_frames = signal_length // HOP_LENGTH
    features[:, valid_frames:] = 0
    padded_frames = ((features.shape[1] + PREPROCESSOR_PAD_TO - 1) // PREPROCESSOR_PAD_TO) * PREPROCESSOR_PAD_TO
    features = F.pad(features, (0, padded_frames - features.shape[1]))
    return features, valid_frames


# --- model --------------------------------------------------------------------------

def _rotate_half(x: torch.Tensor) -> torch.Tensor:
    return torch.cat((-x[..., HEAD_DIM // 2 :], x[..., : HEAD_DIM // 2]), dim=-1)


class _PreEncode(torch.nn.Module):
    def __init__(self, dtype=None, device=None):
        super().__init__()
        self.proj = torch.nn.Linear(N_MELS * STACK_FACTOR, D_MODEL, bias=False, dtype=dtype, device=device)


class _Attention(torch.nn.Module):
    def __init__(self, dtype=None, device=None):
        super().__init__()
        self.w_qkv = torch.nn.Linear(D_MODEL, 3 * D_MODEL, bias=False, dtype=dtype, device=device)
        self.out_proj = torch.nn.Linear(D_MODEL, D_MODEL, dtype=dtype, device=device)


class _FeedForward(torch.nn.Module):
    def __init__(self, dtype=None, device=None):
        super().__init__()
        # slot 2 is the (inference no-op) dropout of the checkpoint's layout: net.0 and net.3 hold the weights
        self.net = torch.nn.Sequential(
            torch.nn.Linear(D_MODEL, FFN_DIM, dtype=dtype, device=device),
            torch.nn.GELU(),
            torch.nn.Identity(),
            torch.nn.Linear(FFN_DIM, D_MODEL, dtype=dtype, device=device),
        )


class _EncoderLayer(torch.nn.Module):
    def __init__(self, dtype=None, device=None):
        super().__init__()
        self.norm1 = torch.nn.LayerNorm(D_MODEL, dtype=dtype, device=device)
        self.attn = _Attention(dtype=dtype, device=device)
        self.norm2 = torch.nn.LayerNorm(D_MODEL, dtype=dtype, device=device)
        self.ffn = _FeedForward(dtype=dtype, device=device)

    def forward(self, x: torch.Tensor, cos: torch.Tensor, sin: torch.Tensor, attention_mask: torch.Tensor) -> torch.Tensor:
        length = x.shape[1]
        qkv = self.attn.w_qkv(self.norm1(x))
        qkv = qkv.view(1, length, 3, N_HEADS, HEAD_DIM).permute(2, 0, 3, 1, 4)
        query, key, value = qkv.unbind(0)
        query = query * cos + _rotate_half(query) * sin
        key = key * cos + _rotate_half(key) * sin
        attended = F.scaled_dot_product_attention(query, key, value, attn_mask=attention_mask, dropout_p=0.0, is_causal=False)
        attended = attended.transpose(1, 2).contiguous().view(1, length, D_MODEL)
        x = x + self.attn.out_proj(attended)
        return x + self.ffn.net(self.norm2(x))


class _Encoder(torch.nn.Module):
    def __init__(self, dtype=None, device=None):
        super().__init__()
        self.pre_encode = _PreEncode(dtype=dtype, device=device)
        self.embed_norm = torch.nn.LayerNorm(D_MODEL, dtype=dtype, device=device)
        self.layers = torch.nn.ModuleList([_EncoderLayer(dtype=dtype, device=device) for _ in range(N_LAYERS)])
        self.final_norm = torch.nn.LayerNorm(D_MODEL, dtype=dtype, device=device)


class _SortformerModules(torch.nn.Module):
    def __init__(self, dtype=None, device=None):
        super().__init__()
        self.learnable_sil_emb = torch.nn.Parameter(torch.empty(D_MODEL, dtype=dtype, device=device))
        self.encoder_proj = torch.nn.Linear(D_MODEL, TF_DIM, dtype=dtype, device=device)
        self.subpixel_upsample = torch.nn.Conv1d(TF_DIM, TF_DIM * UPSAMPLE_FACTOR, 3, padding=1, dtype=dtype, device=device)
        self.first_hidden_to_hidden = torch.nn.Linear(TF_DIM, TF_DIM, dtype=dtype, device=device)
        self.single_hidden_to_spks = torch.nn.Linear(TF_DIM, N_SPEAKERS, dtype=dtype, device=device)


@dataclass
class SpeakerCache:
    embeddings: torch.Tensor
    probabilities: torch.Tensor | None
    compressed: bool


class Nemotron3Diarizer(torch.nn.Module):
    """The streaming Sortformer model. Its state dict is the checkpoint's minus the front-end tensors and
    IGNORED_TENSORS. forward() starts a new speaker cache on every call: the module keeps no per-recording state."""

    def __init__(self, dtype=None, device=None):
        super().__init__()
        self.encoder = _Encoder(dtype=dtype, device=device)
        self.sortformer_modules = _SortformerModules(dtype=dtype, device=device)
        # RoPE tables for the longest span (cache + chunk + cache), computed in float32 on the CPU, then stored in the
        # model dtype; not part of the checkpoint
        length = 2 * CACHE_FRAMES + CHUNK_FRAMES
        inv_freq = 1.0 / (10000.0 ** (torch.arange(0, HEAD_DIM, 2, dtype=torch.float32, device="cpu") / HEAD_DIM))
        frequencies = torch.outer(torch.arange(length, dtype=torch.float32, device="cpu"), inv_freq)
        embedding = torch.cat((frequencies, frequencies), dim=-1)
        self.register_buffer("rope_cos", embedding.cos().to(dtype=dtype).view(1, 1, length, HEAD_DIM), persistent=False)
        self.register_buffer("rope_sin", embedding.sin().to(dtype=dtype).view(1, 1, length, HEAD_DIM), persistent=False)

    def _encode(self, x: torch.Tensor, valid_length: int) -> torch.Tensor:
        encoder = self.encoder
        x = encoder.embed_norm(x)
        length = x.shape[1]
        cos = self.rope_cos[:, :, :length]
        sin = self.rope_sin[:, :, :length]
        attention_mask = (torch.arange(length, device=x.device) < valid_length).view(1, 1, 1, length)
        for layer in encoder.layers:
            x = layer(x, cos, sin, attention_mask)
        return encoder.final_norm(x)

    def _pre_encode(self, features: torch.Tensor) -> torch.Tensor:
        proj = self.encoder.pre_encode.proj
        stacked = features.transpose(0, 1).reshape(1, -1, N_MELS * STACK_FACTOR)
        return proj(stacked.to(device=proj.weight.device, dtype=proj.weight.dtype))

    def _speaker_probabilities(self, encoded: torch.Tensor) -> torch.Tensor:
        modules = self.sortformer_modules
        hidden = modules.encoder_proj(encoded)
        upsampled = modules.subpixel_upsample(hidden.transpose(1, 2)).transpose(1, 2)
        upsampled = upsampled.reshape(1, hidden.shape[1], UPSAMPLE_FACTOR, TF_DIM).reshape(1, hidden.shape[1] * UPSAMPLE_FACTOR, TF_DIM)
        classifier_hidden = modules.first_hidden_to_hidden(F.relu(upsampled))
        return torch.sigmoid(modules.single_hidden_to_spks(F.relu(classifier_hidden)))

    @staticmethod
    def _downsample(probabilities: torch.Tensor) -> torch.Tensor:
        return F.avg_pool1d(
            probabilities.transpose(1, 2),
            kernel_size=UPSAMPLE_FACTOR,
            stride=UPSAMPLE_FACTOR,
            ceil_mode=True,
            count_include_pad=False,
        ).transpose(1, 2)

    @staticmethod
    def _log_scores(probabilities: torch.Tensor) -> torch.Tensor:
        log_probs = torch.log(torch.clamp(probabilities, min=PRED_SCORE_THRESHOLD))
        log_inverse = torch.log(torch.clamp(1.0 - probabilities, min=PRED_SCORE_THRESHOLD))
        return log_probs - log_inverse + log_inverse.sum(dim=2, keepdim=True) - math.log(0.5)

    @staticmethod
    def _boost_topk(scores: torch.Tensor, count: int, scale: float) -> torch.Tensor:
        indices = torch.topk(scores, count, dim=1, largest=True, sorted=False).indices
        batches = torch.arange(scores.shape[0], device=scores.device).view(-1, 1, 1)
        speakers = torch.arange(scores.shape[2], device=scores.device).view(1, 1, -1)
        scores[batches, indices, speakers] -= scale * math.log(0.5)
        return scores

    def _compress_cache(self, embeddings: torch.Tensor, probabilities: torch.Tensor) -> tuple[torch.Tensor, torch.Tensor]:
        frames_per_speaker = CACHE_FRAMES // N_SPEAKERS - SILENCE_FRAMES_PER_SPEAKER
        strong_count = math.floor(frames_per_speaker * STRONG_BOOST_RATE)
        weak_count = math.floor(frames_per_speaker * WEAK_BOOST_RATE)
        minimum_positive = math.floor(frames_per_speaker * MIN_POS_SCORES_RATE)

        scores = self._log_scores(probabilities)
        is_speech = probabilities > 0.5
        scores = torch.where(is_speech, scores, scores.new_tensor(float("-inf")))
        positive = scores > 0
        replace = (~positive) & is_speech & (positive.sum(dim=1, keepdim=True) >= minimum_positive)
        scores = torch.where(replace, scores.new_tensor(float("-inf")), scores)
        scores[:, CACHE_FRAMES:, :] += SCORES_BOOST_LATEST
        scores = self._boost_topk(scores, strong_count, 2.0)
        scores = self._boost_topk(scores, weak_count, 1.0)
        silence_scores = torch.full(
            (scores.shape[0], SILENCE_FRAMES_PER_SPEAKER, N_SPEAKERS), float("inf"), device=scores.device, dtype=scores.dtype
        )
        scores = torch.cat((scores, silence_scores), dim=1)

        scored_frames = scores.shape[1]
        real_frames = scored_frames - SILENCE_FRAMES_PER_SPEAKER
        flattened = scores.permute(0, 2, 1).reshape(scores.shape[0], -1)
        values, indices = torch.topk(flattened, CACHE_FRAMES, dim=1, sorted=False)
        indices = torch.where(values != float("-inf"), indices, indices.new_full((), MAX_INDEX))
        indices = torch.sort(indices, dim=1).values
        disabled = indices == MAX_INDEX
        indices = torch.remainder(indices, scored_frames)
        disabled |= indices >= real_frames
        indices[disabled] = 0

        embedding_indices = indices.unsqueeze(-1).expand(-1, -1, D_MODEL)
        probability_indices = indices.unsqueeze(-1).expand(-1, -1, N_SPEAKERS)
        cached_embeddings = torch.gather(embeddings, 1, embedding_indices)
        cached_probabilities = torch.gather(probabilities, 1, probability_indices)
        learned_silence = self.sortformer_modules.learnable_sil_emb.view(1, 1, D_MODEL)
        cached_embeddings = torch.where(disabled.unsqueeze(-1), learned_silence, cached_embeddings)
        cached_probabilities = torch.where(disabled.unsqueeze(-1), torch.zeros_like(cached_probabilities), cached_probabilities)
        return cached_embeddings, cached_probabilities

    def forward(self, features: torch.Tensor, valid_frames: int) -> torch.Tensor:
        """[128, frames] log-Mel features -> [1, valid_frames, 8] speaker probabilities (10 ms frames)."""
        weight = self.encoder.pre_encode.proj.weight
        cache = SpeakerCache(
            embeddings=torch.empty((1, 0, D_MODEL), device=weight.device, dtype=weight.dtype),
            probabilities=None,
            compressed=False,
        )
        output_chunks = []
        raw_chunk_frames = CHUNK_FRAMES * STACK_FACTOR
        # counts the chunks this loop has queued: on CUDA the last chunk's kernels may still be running (no sync is added)
        pbar = progress_bar((features.shape[1] + raw_chunk_frames - 1) // raw_chunk_frames)
        for start in range(0, features.shape[1], raw_chunk_frames):
            chunk = features[:, start : start + raw_chunk_frames]
            chunk_valid_raw = max(0, min(valid_frames - start, chunk.shape[1]))
            chunk_embeddings = self._pre_encode(chunk)
            chunk_valid = (chunk_valid_raw + STACK_FACTOR - 1) // STACK_FACTOR
            combined = torch.cat((cache.embeddings, chunk_embeddings), dim=1)
            combined_valid = cache.embeddings.shape[1] + chunk_valid
            encoded = self._encode(combined, combined_valid)
            high_resolution = self._speaker_probabilities(encoded)
            output_mask = (torch.arange(combined.shape[1], device=weight.device) < combined_valid).repeat_interleave(UPSAMPLE_FACTOR)
            high_resolution = high_resolution * output_mask.view(1, -1, 1)
            low_resolution = self._downsample(high_resolution).detach()

            cache_length = cache.embeddings.shape[1]
            chunk_probabilities = low_resolution[:, cache_length : cache_length + chunk_embeddings.shape[1]]
            high_start = cache_length * UPSAMPLE_FACTOR
            high_end = high_start + chunk_embeddings.shape[1] * UPSAMPLE_FACTOR
            output_chunks.append(high_resolution[:, high_start:high_end])

            updated_embeddings = torch.cat((cache.embeddings, chunk_embeddings), dim=1)
            if cache.compressed:
                updated_probabilities = torch.cat((cache.probabilities, chunk_probabilities), dim=1)
            else:
                updated_probabilities = torch.cat((low_resolution[:, :cache_length], chunk_probabilities), dim=1)
            if updated_embeddings.shape[1] > CACHE_FRAMES:
                updated_embeddings, updated_probabilities = self._compress_cache(updated_embeddings, updated_probabilities)
                cache.compressed = True
            cache.embeddings = updated_embeddings
            cache.probabilities = updated_probabilities
            if pbar is not None:
                pbar.update(1)

        return torch.cat(output_chunks, dim=1)[:, :valid_frames]


# --- post-processing ----------------------------------------------------------------

def contiguous_segments(probabilities: torch.Tensor) -> list[tuple[float, float, int]]:
    """Official post-processing: probability > 0.5, then contiguous 10 ms runs per speaker channel, as
    (start_seconds, end_seconds, channel), ordered by channel then time. No smoothing, gap filling or minimum length."""
    if probabilities.ndim == 3:
        if probabilities.shape[0] != 1:
            raise ValueError("one recording at a time")
        probabilities = probabilities[0]
    active = probabilities > SPEECH_THRESHOLD
    segments: list[tuple[float, float, int]] = []
    for speaker in range(active.shape[1]):
        indices = torch.nonzero(active[:, speaker], as_tuple=False).flatten().cpu().tolist()
        if not indices:
            continue
        start = previous = indices[0]
        for frame in indices[1:]:
            if frame != previous + 1:
                segments.append((start * FRAME_SECONDS, (previous + 1) * FRAME_SECONDS, speaker))
                start = frame
            previous = frame
        segments.append((start * FRAME_SECONDS, (previous + 1) * FRAME_SECONDS, speaker))
    return segments
