"""The ComfyUI AUDIO contract at a NexusTools node's input.

ComfyUI reads an AUDIO value structurally -- audio["waveform"], audio["sample_rate"] -- and never checks its type: core Load Audio gives a
dict, VideoHelperSuite's Load Video a lazy Mapping (videohelpersuite.utils.LazyAudioMap) that decodes the file's audio on first access.
"""

from collections.abc import Mapping

import torch


def audio_input(node_name: str, audio) -> dict:
    """A valid AUDIO value as a plain {"waveform", "sample_rate"} dict (the same waveform tensor, sample_rate as an int). Reading it decodes
    a lazy one; anything that is not a Mapping with a non-empty [batch, channels, samples] tensor and a positive sample rate is refused."""
    if not isinstance(audio, Mapping) or "waveform" not in audio or "sample_rate" not in audio:
        raise ValueError(f"{node_name}: audio input is not a valid AUDIO value (expected a mapping with 'waveform' and 'sample_rate').")
    waveform = audio["waveform"]
    if not torch.is_tensor(waveform) or waveform.dim() != 3:
        raise ValueError(f"{node_name}: audio waveform must be a [batch, channels, samples] tensor, got {getattr(waveform, 'shape', type(waveform))}.")
    if waveform.shape[0] == 0 or waveform.shape[1] == 0 or waveform.shape[-1] == 0:
        raise ValueError(f"{node_name}: audio waveform is empty.")
    rate = audio["sample_rate"]
    try:
        sample_rate = int(rate)
    except (TypeError, ValueError) as e:
        raise ValueError(f"{node_name}: audio sample_rate must be numeric, got {rate!r}.") from e
    if isinstance(rate, bool) or sample_rate <= 0:
        raise ValueError(f"{node_name}: invalid sample rate {rate!r}.")
    return {"waveform": waveform, "sample_rate": sample_rate}
