"""The peaks a NexusTools node sends its frontend to draw an AUDIO waveform (Save Audio, Save Video): bounded, read-only."""

import math

import torch

PEAK_COUNT = 1500  # waveform points a node sends to draw an AUDIO (bounded whatever its duration)


def waveform_peaks(waveform: torch.Tensor) -> list[float]:
    """Peak amplitude (all channels) of up to PEAK_COUNT equal slices of a [channels, samples] waveform: what a node draws. Reads only."""
    level = waveform.abs().amax(0).float()
    count = min(PEAK_COUNT, level.shape[0])
    size = math.ceil(level.shape[0] / count)
    level = torch.nn.functional.pad(level, (0, size * count - level.shape[0]))
    return [round(v, 4) for v in level.reshape(count, size).amax(1).tolist()]
