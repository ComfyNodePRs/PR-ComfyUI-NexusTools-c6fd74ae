"""Nemotron-3 diarization backend: ComfyUI's side of the runtime in nemotron3.py (Apache-2.0).

The checkpoint (Nemotron-3-Diarization.nemo, installed by hand, never downloaded) is read once into a torch module held
by a CoreModelPatcher -- the pattern Load Separation Model - NexusTools uses -- so ComfyUI's model management puts it on
the GPU for a call and may offload it again at any time; nothing here keeps a device, a copy of the weights or a cache
of its own. Every call starts a fresh speaker cache inside the model, so nothing carries over from one recording to the
next.

Satisfies the DiarizationBackend protocol (diarization_common.py): the Nemotron-specific work ends here, at a
DiarizationResult built with the conventions of sortformer_v2_1 and sherpa_pyannote_eres2net:
- segments are the official Nemotron ones (probability > 0.5, contiguous 10 ms runs, no smoothing), minus those
  shorter than min_duration_on_ms (0 keeps every one);
- num_speakers 1-4 keeps that many of the genuinely active channels, the most active first (sortformer_v2_1's rule);
  with num_speakers 0, more than MAX_SPEAKERS active channels keep the MAX_SPEAKERS most active (sherpa's rule). Every
  reduction is disclosed in notes;
- the kept channels become speaker indices 0.. in order of first appearance; overlapping speech stays overlapping.

Model C of the Diarization Models Loader (diarization_models.py, backend_id "nemotron3").
"""

import torch

import comfy.model_management
import comfy.model_patcher

from . import nemotron3
from .diarization_common import MAX_SPEAKERS, DiarizationResult, Segment


class Nemotron3Backend:
    backend_id = "nemotron3"

    def __init__(self, model_path: str):
        state_dict = nemotron3.load_checkpoint(model_path)
        # the front end runs on the CPU (nemotron3.extract_log_mel): its two tensors stay out of the model
        self.window = state_dict.pop(nemotron3.WINDOW)
        self.filterbank = state_dict.pop(nemotron3.FILTERBANK)
        for name in nemotron3.IGNORED_TENSORS:
            state_dict.pop(name)
        # built on the meta device and given the checkpoint's own tensors: no throwaway initialisation, and the
        # checkpoint dtype (bfloat16) is kept
        model = nemotron3.Nemotron3Diarizer(dtype=state_dict["encoder.pre_encode.proj.weight"].dtype, device="meta")
        model.load_state_dict(state_dict, strict=True, assign=True)
        self.patcher = comfy.model_patcher.CoreModelPatcher(
            model,
            load_device=comfy.model_management.get_torch_device(),
            offload_device=comfy.model_management.unet_offload_device(),
        )

    def probabilities(self, waveform: torch.Tensor, sample_rate: int) -> torch.Tensor:
        """[channels, samples] waveform at any rate -> [1, frames, 8] raw speaker probabilities (10 ms frames), before
        any thresholding."""
        waveform = nemotron3.prepare_waveform(waveform, sample_rate)
        features, valid_frames = nemotron3.extract_log_mel(waveform, self.window, self.filterbank)
        # the model's modules are plain torch ones (no lowvram casting), so it is always loaded whole
        comfy.model_management.load_models_gpu([self.patcher], force_full_load=True)
        return self.patcher.model(features, valid_frames)

    def diarize(
        self,
        waveform: torch.Tensor,
        sample_rate: int,
        num_speakers: int,
        min_duration_on_ms: int = 0,
    ) -> DiarizationResult:
        return result_from_probabilities(self.probabilities(waveform, sample_rate), num_speakers, min_duration_on_ms)


def _seconds(frames: int) -> str:
    return f"{frames * nemotron3.FRAME_SECONDS:.2f} s"


def result_from_probabilities(probabilities: torch.Tensor, num_speakers: int, min_duration_on_ms: int = 0) -> DiarizationResult:
    """[1, frames, 8] (or [frames, 8]) Nemotron probabilities -> DiarizationResult."""
    min_on = max(0, min_duration_on_ms)
    raw = []  # (start_sec, end_sec, channel, frames)
    for start, end, channel in nemotron3.contiguous_segments(probabilities):
        frames = round((end - start) / nemotron3.FRAME_SECONDS)
        # the same rule as sortformer_v2_1: a segment shorter than min_duration_on_ms is dropped (0 keeps all)
        if frames * nemotron3.HOP_LENGTH * 1000 >= min_on * nemotron3.SAMPLE_RATE:
            raw.append((start, end, channel, frames))
    raw.sort(key=lambda s: (s[0], s[2]))

    notes: list[str] = [
        f"nemotron3 has no num_speakers input: it always predicts {nemotron3.N_SPEAKERS} fixed speaker channels, and a "
        "requested count only narrows down the genuinely active ones (it never fabricates a speaker)."
    ]

    activity: dict[int, int] = {}  # channel -> active frames, in order of first appearance
    for _, _, channel, frames in raw:
        activity[channel] = activity.get(channel, 0) + frames

    limit = num_speakers if num_speakers > 0 else MAX_SPEAKERS
    kept = set(activity)
    if len(activity) > limit:
        # stable sort: equal activity keeps the order of first appearance
        ranked = sorted(activity.items(), key=lambda kv: kv[1], reverse=True)
        kept = {channel for channel, _ in ranked[:limit]}
        dropped = ", ".join(f"channel {channel} ({_seconds(frames)})" for channel, frames in ranked[limit:])
        if num_speakers > 0:
            notes.append(
                f"num_speakers={num_speakers} was requested; kept only the {num_speakers} most active of {len(activity)} "
                f"genuinely active speaker channels (post-processing selection, not a model-level constraint); dropped "
                f"{dropped}."
            )
        else:
            notes.append(
                f"nemotron3 reported {len(activity)} active speaker channels, more than the {MAX_SPEAKERS} NexusTools "
                f"supports; kept only the {MAX_SPEAKERS} most active (by total active duration) and dropped {dropped}."
            )
    elif num_speakers > len(activity):
        notes.append(
            f"num_speakers={num_speakers} was requested but only {len(activity)} speaker(s) showed genuine activity; "
            "no speaker was fabricated to fill the remaining count."
        )

    # Normalize by first appearance, same convention as sortformer_v2_1: speaker 0 is whichever kept channel starts
    # speaking first, etc.
    channel_to_index = {channel: i for i, channel in enumerate(c for c in activity if c in kept)}
    segments = [
        Segment(start_sec=start, end_sec=end, speaker_index=channel_to_index[channel])
        for start, end, channel, _ in raw
        if channel in kept
    ]
    return DiarizationResult(segments=segments, num_speakers_detected=len(channel_to_index), notes=notes)
