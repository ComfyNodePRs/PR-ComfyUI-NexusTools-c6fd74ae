"""Shared vocal-separation and per-speaker audio rendering helpers.

Used by every node that needs to turn a SeparationModel + AUDIO into a
vocals/non_vocals split, or a DiarizationResult + vocals AUDIO into
per-speaker AUDIO tracks: Speaker Diarization - NexusTools and its Continue
replay (speaker_output_replay.py) call these directly instead of duplicating
this logic. No backend-selection or
inference logic lives here -- only audio rendering, mirroring
diarization_common.py's own "no inference logic" rule for shared contracts.
"""

import comfy.model_management
import numpy as np
import torch
import torch.nn.functional as F
import torchaudio.functional as taf

from .diarization_common import MAX_SPEAKERS, SEGMENT_FADE_MS, DiarizationResult, Segment, SeparationModel, progress_bar

# Separation always runs internally at stereo 44.1kHz (what Mel-Band RoFormer
# was trained on), in fixed-size overlapping chunks so long clips stay within
# a reasonable memory/compute budget. Not exposed as a widget.
_SEPARATION_SAMPLE_RATE = 44100
_SEPARATION_CHUNK_SECONDS = 8.0
_SEPARATION_OVERLAP_FRACTION = 0.1


# --- separation ---------------------------------------------------------------

def _chunked_separate(model, stereo_waveform: torch.Tensor) -> torch.Tensor:
    """Runs `model` over `stereo_waveform` [2, T] in overlapping chunks,
    cross-fading only the edges genuinely shared with a neighboring chunk,
    and returns the reconstructed [2, T] vocals.

    The true leading edge of the first chunk and the true trailing edge of
    the last chunk are never faded (weight stays 1 there) -- only fixes a
    confirmed weight_sum==0 defect at the real start/end of the audio;
    interior crossfades between chunks are unchanged."""
    chunk_len = int(_SEPARATION_CHUNK_SECONDS * _SEPARATION_SAMPLE_RATE)
    overlap = max(1, int(chunk_len * _SEPARATION_OVERLAP_FRACTION))
    step = chunk_len - overlap
    total = stereo_waveform.shape[-1]

    if total <= chunk_len:
        with torch.no_grad():
            return model(stereo_waveform.unsqueeze(0).float())[0]

    ramp_up = torch.linspace(0.0, 1.0, overlap, device=stereo_waveform.device, dtype=torch.float32)
    ramp_down = ramp_up.flip(0)

    output = torch.zeros_like(stereo_waveform, dtype=torch.float32)
    weight_sum = torch.zeros(total, device=stereo_waveform.device, dtype=torch.float32)
    pbar = progress_bar(1 + (total - chunk_len + step - 1) // step)  # one unit per chunk the loop below runs

    with torch.no_grad():
        pos = 0
        while True:
            end = min(pos + chunk_len, total)
            length = end - pos
            is_first = pos == 0
            is_last = end >= total

            chunk = stereo_waveform[:, pos:end].float()
            if length < chunk_len:
                chunk = F.pad(chunk, (0, chunk_len - length))

            pred = model(chunk.unsqueeze(0))[0][..., :length]

            w = torch.ones(length, device=stereo_waveform.device, dtype=torch.float32)
            fade_in = min(overlap, length)
            fade_out = min(overlap, length)
            if not is_first:
                w[:fade_in] = ramp_up[-fade_in:]
            if not is_last:
                w[-fade_out:] = ramp_down[:fade_out]

            output[:, pos:end] += pred * w
            weight_sum[pos:end] += w
            if pbar is not None:
                pbar.update(1)

            if end >= total:
                break
            pos += step

    return output / weight_sum.clamp(min=1e-8)


def _separate_vocals(separation_model: SeparationModel, audio: dict) -> tuple[dict, dict]:
    """Runs the separation model on `audio` and returns (vocals_audio,
    non_vocals_audio), both at the original sample rate/channel layout/
    timeline. non_vocals is exactly (original mixture - final vocals)."""
    model = separation_model.model
    patcher = separation_model.patcher

    orig_waveform = audio["waveform"][0]  # [C, T]
    orig_sample_rate = int(audio["sample_rate"])
    orig_channels = orig_waveform.shape[0]

    # -> internal stereo, 44.1kHz analysis copy only.
    if orig_channels == 1:
        stereo_waveform = orig_waveform.repeat(2, 1)
    elif orig_channels == 2:
        stereo_waveform = orig_waveform
    else:
        stereo_waveform = orig_waveform[:2]

    if orig_sample_rate != _SEPARATION_SAMPLE_RATE:
        stereo_waveform = taf.resample(stereo_waveform, orig_sample_rate, _SEPARATION_SAMPLE_RATE)

    comfy.model_management.load_models_gpu([patcher], force_full_load=True)
    device = patcher.load_device
    stereo_waveform = stereo_waveform.to(device)

    vocals_proc = _chunked_separate(model, stereo_waveform)
    vocals_proc = vocals_proc.to(comfy.model_management.intermediate_device())

    # -> restore original sample rate.
    if orig_sample_rate != _SEPARATION_SAMPLE_RATE:
        vocals_restored = taf.resample(vocals_proc, _SEPARATION_SAMPLE_RATE, orig_sample_rate)
    else:
        vocals_restored = vocals_proc

    # -> restore original channel layout.
    if orig_channels == 1:
        vocals_restored = vocals_restored.mean(dim=0, keepdim=True)
    elif orig_channels > 2:
        vocals_restored = vocals_restored.mean(dim=0, keepdim=True).repeat(orig_channels, 1)

    # -> restore exact original timeline length (resampling can shift length by a sample or two).
    target_len = orig_waveform.shape[-1]
    cur_len = vocals_restored.shape[-1]
    if cur_len > target_len:
        vocals_restored = vocals_restored[..., :target_len]
    elif cur_len < target_len:
        vocals_restored = F.pad(vocals_restored, (0, target_len - cur_len))

    vocals_restored = vocals_restored.to(dtype=orig_waveform.dtype, device=orig_waveform.device)
    vocals_audio = {"waveform": vocals_restored.unsqueeze(0), "sample_rate": orig_sample_rate}

    non_vocals_waveform = orig_waveform - vocals_restored
    non_vocals_audio = {"waveform": non_vocals_waveform.unsqueeze(0), "sample_rate": orig_sample_rate}

    return vocals_audio, non_vocals_audio


# --- per-speaker audio rendering ------------------------------------------------

def _speaker_gain_mask(num_samples: int, sample_rate: int, segments, fade_ms: int) -> np.ndarray:
    """1D gain mask: 1.0 inside this speaker's segments, 0.0 elsewhere, with a
    linear fade_ms ramp at each segment's edges. Segments never overlap for
    the same speaker in SortFormer's output, but np.maximum keeps this safe
    even if a future backend's segments do.

    Sparse by construction (Phase 6D-F1.0): every segment touches ONLY the slice
    [start:end] of the one float32 mask, so the cost is O(num_samples + the total
    length of the segments) instead of one full-length array and one full-length
    np.maximum per segment. The result is bit-for-bit the dense algorithm's:
    - the scalar conversions (round() is half-to-even, max/min clipping, the fade
      length, the float32 ramp) are the same expressions in the same order;
    - the dense algorithm's per-segment array is 0.0 outside [start:end] and every mask
      value is >= +0.0, so taking the element-wise max with it leaves the rest of the
      mask as it is;
    - inside the slice the very same float32 operations are applied (the fade-in
      and fade-out ramps multiply where they overlap, i.e. for a segment shorter
      than two fades), and max() is order-independent, so overlaps, duplicates and
      adjacent segments (which keep their own fades) come out identical.
    The dev test suite's oracles/dense_speaker_renderer.py keeps the historical dense algorithm as
    a frozen oracle; its test_speaker_renderer_oracle.py compares byte for byte."""
    mask = np.zeros(num_samples, dtype=np.float32)
    fade_samples = max(1, int(round(sample_rate * fade_ms / 1000)))
    ramps: dict[int, np.ndarray] = {}  # fade length -> its ramp: a few distinct lengths per call, each computed once

    for seg in segments:
        start = max(0, int(round(seg.start_sec * sample_rate)))
        end = min(num_samples, int(round(seg.end_sec * sample_rate)))
        if end <= start:
            continue
        length = end - start
        fi = min(fade_samples, length)  # >= 1: length >= 1 and fade_samples >= 1
        ramp = ramps.get(fi)
        if ramp is None:
            ramp = ramps[fi] = np.linspace(0.0, 1.0, fi, dtype=np.float32)
        local = np.ones(length, dtype=np.float32)
        local[:fi] *= ramp
        local[length - fi :] *= ramp[::-1]
        np.maximum(mask[start:end], local, out=mask[start:end])

    return mask


def _build_speaker_audio(vocals_audio: dict, segments) -> dict:
    waveform = vocals_audio["waveform"][0]  # [C, T]
    sample_rate = int(vocals_audio["sample_rate"])
    num_samples = waveform.shape[-1]

    mask = _speaker_gain_mask(num_samples, sample_rate, segments, SEGMENT_FADE_MS)
    mask_t = torch.from_numpy(mask).to(dtype=waveform.dtype, device=waveform.device)
    speaker_waveform = waveform * mask_t.unsqueeze(0)

    return {"waveform": speaker_waveform.unsqueeze(0), "sample_rate": sample_rate}


def _silent_audio_like(vocals_audio: dict) -> dict:
    waveform = vocals_audio["waveform"][0]
    return {"waveform": torch.zeros_like(waveform).unsqueeze(0), "sample_rate": int(vocals_audio["sample_rate"])}


def _segments_info_dict(result: DiarizationResult) -> dict:
    return {
        "schema_version": 1,
        "num_speakers_detected": result.num_speakers_detected,
        "segments": [
            {"start_sec": seg.start_sec, "end_sec": seg.end_sec, "speaker_index": seg.speaker_index}
            for seg in result.segments
        ],
        "notes": list(result.notes),
    }


def _slice_result(vocals_audio: dict, result: DiarizationResult) -> tuple[list[dict], dict]:
    """Cuts a DiarizationResult (from a real backend run, from Manual Selection, or from
    committed frontend edits -- same shape every time) into up to
    MAX_SPEAKERS AUDIO tracks, always from `vocals_audio`, plus the schema-1 segments_info
    of that result. The one and only speaker-audio renderer of Speaker Diarization -
    NexusTools, also used by its Continue replay (speaker_lanes_from_segments_info)."""
    segments_by_speaker: list[list] = [[] for _ in range(MAX_SPEAKERS)]
    for seg in result.segments:
        if 0 <= seg.speaker_index < MAX_SPEAKERS:
            segments_by_speaker[seg.speaker_index].append(seg)

    speaker_audios = [
        _build_speaker_audio(vocals_audio, segs) if segs else _silent_audio_like(vocals_audio)
        for segs in segments_by_speaker
    ]

    return speaker_audios, _segments_info_dict(result)


def speaker_lanes_from_segments_info(vocals_audio: dict, segments_info: dict) -> list[dict]:
    """The four speaker AUDIO values (speaker_1..4) a Speaker run produced, rebuilt from what a Continue checkpoint stores:
    the separated `vocals` and the run's `segments_info`. THE SAME renderer as the Speaker itself (_slice_result, hence the one
    sparse gain mask): this only turns the stored dict back into the DiarizationResult that _slice_result takes. Nothing but the
    vocals waveform / sample rate and each segment's start_sec, end_sec and speaker_index is read, so nothing else has to be
    stored to reproduce speaker_1..4 bit for bit (the dev test suite's test_speaker_renderer_oracle.py guards it against the frozen dense oracle)."""
    result = DiarizationResult(
        segments=[Segment(start_sec=s["start_sec"], end_sec=s["end_sec"], speaker_index=s["speaker_index"]) for s in segments_info["segments"]],
        num_speakers_detected=segments_info["num_speakers_detected"],
        notes=list(segments_info.get("notes", [])),
    )
    return _slice_result(vocals_audio, result)[0]
