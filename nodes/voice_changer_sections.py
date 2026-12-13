"""A Voice Changer section's audio, as a run renders it before (New voice, Original voice) or after (Master) the conversion: one strip of
settings, {"regions", "timeline_mode", "level_db", "effects", "speed", "pitch_semitones"} -- regions / timeline_mode / level_db / effects a
Mixer strip's (nodes/mixer.py validates them), speed in SPEED_RANGE (1: unchanged), pitch_semitones in PITCH_RANGE_ST (0: unchanged):

    Level -> FULL / TRIM / MERGE (its regions' timeline) -> EQ -> FX -> Speed -> Pitch -> silence outside its regions

reusing the Mixer's engines (apply_level, audio_regions, apply_eq, apply_fx_chain). The regions silence the audio LAST (on the timeline
Speed gives them), unlike a Mixer track's: a time stretch never restarts after silence, and an EQ / FX tail never rings into a gap. EQ and
FX run at the Mixer Sample Rate (DSP_SAMPLE_RATE): a section using either is resampled there for them and back to its own rate and length
(to_mixer_rate's resampler) -- its output rate never changes. Speed and Pitch are the live playback's WSOLA + resampling (apply_speed: duration
/ speed, the pitch kept; apply_pitch: the duration kept, the formants moved with the pitch). A neutral step is skipped: a default section is
the very same AUDIO, sample for sample.
"""

import math

import numpy as np
import torch

from .audio_regions import cut, track_pieces
from .fx_chain import apply_fx_chain
from .mixer import DEFAULT_MIXER_SAMPLE_RATE, apply_eq, apply_level, to_mixer_rate, track_active

MIXER_FIELDS = ("regions", "timeline_mode", "level_db", "effects")
SPEED_RANGE = (0.5, 2.0)
PITCH_RANGE_ST = (-12.0, 12.0)
DSP_SAMPLE_RATE = DEFAULT_MIXER_SAMPLE_RATE  # the Mixer Sample Rate the EQ and FX run at


# --- rendering ---------------------------------------------------------------------------------------------------------------------------

def _eq_on(eq) -> bool:
    return bool(eq) and eq["enabled"] and (eq["preamp_db"] != 0 or any(g != 0 for g in eq["bands_db"]))


def _fit(waveform: torch.Tensor, n: int) -> torch.Tensor:
    """`waveform` cut or padded with silence to exactly `n` samples."""
    if waveform.shape[-1] >= n:
        return waveform[..., :n]
    return torch.nn.functional.pad(waveform, (0, n - waveform.shape[-1]))


def at_rate(audio: dict, rate: int, n: int | None = None) -> dict:
    """`audio` resampled to `rate` (the Mixer's resampler; the very same AUDIO at its own rate), fitted to `n` samples when given."""
    out = to_mixer_rate(audio, rate)
    return out if n is None else {"waveform": _fit(out["waveform"], n), "sample_rate": rate}


def apply_dsp(audio: dict, eq, fx, owner: str, active=None) -> dict:
    """The section's EQ then FX at DSP_SAMPLE_RATE, back to its own rate and length; neither on: the very same AUDIO. `active`: its active
    samples (where its FX add their noise; None: all of it)."""
    if not _eq_on(eq) and not any(e["enabled"] for e in (fx or {}).get("effects", [])):
        return audio
    rate, n = audio["sample_rate"], audio["waveform"].shape[-1]
    on = None if active is None else [(a * DSP_SAMPLE_RATE // rate, b * DSP_SAMPLE_RATE // rate) for a, b in active]
    out = apply_fx_chain(apply_eq(at_rate(audio, DSP_SAMPLE_RATE), eq, owner), fx, active=on)
    return at_rate(out, rate, n)


def _rows(audio: dict):
    w = audio["waveform"]
    return w.reshape(-1, w.shape[-1]).cpu().double().numpy(), w


WSOLA_FRAME_MS = 30  # web/nexustools_vc_time_pitch.js FRAME_MS / SEARCH_MS: the live playback's WSOLA
WSOLA_SEARCH_MS = 10


def apply_speed(audio: dict, speed: float) -> dict:
    """The audio played `speed` times faster, its pitch and formants kept: round(samples / speed) samples; 1: the very same AUDIO. WSOLA, the
    live playback's method and parameters (web/nexustools_vc_time_pitch.js): Hann frames of WSOLA_FRAME_MS at 50 % overlap, each taken where
    its overlap best matches the natural continuation within +-WSOLA_SEARCH_MS (found on the channels' mean: every channel cut alike). Unlike a
    phase vocoder (about -3.5 dB on speech) it keeps the level."""
    if speed == 1.0:
        return audio
    x, w = _rows(audio)
    rate = audio["sample_rate"]
    hop = round(WSOLA_FRAME_MS / 2000 * rate)
    size = 2 * hop
    delta = 2 * round(WSOLA_SEARCH_MS / 2000 * rate)
    n = round(w.shape[-1] / speed)
    frames = math.ceil(n / hop) + 2
    pad = size + delta + 1
    last = round((frames - 2) * hop * speed) + delta + size + pad  # the furthest a frame can read
    x = np.pad(x, ((0, 0), (pad, max(pad, last - x.shape[-1]))))
    mono = x.mean(0)
    window = 0.5 - 0.5 * np.cos(2 * np.pi * np.arange(size) / size)  # periodic Hann: frames at `hop` sum to exactly 1
    out = np.zeros((x.shape[0], (frames + 1) * hop))
    prev = None
    for k in range(frames):
        start = pad + round((k - 1) * hop * speed)  # output frame k starts at (k - 1) * hop: the first full-overlap sample is output 0
        if prev is not None:
            natural = mono[prev + hop:prev + 2 * hop:4]
            shifts = np.lib.stride_tricks.sliding_window_view(mono[start - delta:start + delta + hop], hop)[::2, ::4]
            score = shifts @ natural / np.sqrt((shifts * shifts).sum(1) + 1e-12)
            best = delta // 2  # the natural continuation (shift 0) unless another one matches strictly better
            score[best] += 1e-9 * abs(score[best])
            start += 2 * int(np.argmax(score)) - delta
        out[:, k * hop:k * hop + size] += window * x[:, start:start + size]
        prev = start
    y = torch.from_numpy(out[:, hop:hop + n]).to(w.device, w.dtype)
    return {"waveform": y.reshape(*w.shape[:-1], n), "sample_rate": rate}


def apply_pitch(audio: dict, semitones: float) -> dict:
    """The audio `semitones` higher, its duration kept; 0: the very same AUDIO. The live playback's method (web/nexustools_vc_time_pitch.js):
    stretched `ratio` times longer by apply_speed (WSOLA), then read `ratio` times as fast (Catmull-Rom). Like a resampler, it moves the
    formants with the pitch: the voice's character changes too."""
    if semitones == 0:
        return audio
    ratio = 2 ** (semitones / 12)
    w = audio["waveform"]
    n = w.shape[-1]
    x, _ = _rows(apply_speed(audio, 1 / ratio))
    pos = np.arange(n) * ratio
    k = pos.astype(np.int64)
    t = pos - k
    at = lambda i: x[:, np.clip(i, 0, x.shape[-1] - 1)]
    y0, y1, y2, y3 = at(k - 1), at(k), at(k + 1), at(k + 2)
    out = y1 + 0.5 * t * (y2 - y0 + t * (2 * y0 - 5 * y1 + 4 * y2 - y3 + t * (3 * (y1 - y2) + y3 - y0)))
    return {"waveform": torch.from_numpy(out).to(w.device, w.dtype).reshape(w.shape), "sample_rate": audio["sample_rate"]}


def render(audio: dict, section: dict, fx, owner: str) -> tuple[dict, dict, list]:
    """(the section's audio, the same unmasked -- its regions only cut the timeline, the Target's original outside them --, its active
    samples on that timeline: [first, last) intervals, after the cut and Speed). `fx`: the chain it runs (resolve_fx)."""
    level = apply_level(audio, section["level_db"])
    pieces = track_pieces(level, section["regions"], section["timeline_mode"], owner)
    active = track_active(level, section["regions"], pieces)
    out = {"waveform": cut(level["waveform"], pieces), "sample_rate": audio["sample_rate"]}
    n = out["waveform"].shape[-1]
    out = apply_pitch(apply_speed(apply_dsp(out, section["effects"].get("eq"), fx, owner, active), section["speed"]), section["pitch_semitones"])
    m = out["waveform"].shape[-1]
    if m != n:
        active = [(round(a * m / n), round(b * m / n)) for a, b in active]
    if not section["regions"]:
        return out, out, active
    w = out["waveform"]
    masked = torch.zeros_like(w)
    for a, b in active:
        masked[..., a:b] = w[..., a:b]
    return {"waveform": masked, "sample_rate": out["sample_rate"]}, out, active
