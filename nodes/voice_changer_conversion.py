"""Voice Changer - NexusTools: what turns CosyVoice3's raw output into the Master's input, and the conversion's key.

The Original voice's speech regions (speech_regions); the conversion fitted to the Original voice's duration with its silences restored to
digital silence (restore_silences); Auto volume, one gain per speech region (auto_volume); the conversion's key -- the loaded model's
verified hashes and the exact speech and voice samples (conversion_key): the same key gives the same samples (CosyVoice3 is deterministic);
Preserve Original: the mono conversion placed where the Original voice is, left / right, over time (preserve_position).
"""

import hashlib
import math

import numpy as np
import torch
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from scipy.signal import lfilter, lfilter_zi

SR = 24000
# The Target's speech / silence detector (10 ms frames above -50 dBFS, gaps under 150 ms bridged, bursts under 50 ms dropped) and the
# silence restoration validated in the Phase 3B functional tests: 40 ms kept before an onset, the converted tail kept after a speech end
# while audible (-40 dB, 250 ms at most), 10 ms fades.
FRAME, THRESHOLD_DB, MIN_SILENCE, MIN_SPEECH = 0.01, -50.0, 0.15, 0.05
GUARD, FADE, TAIL_DB, TAIL_MAX = 0.04, 0.01, -40.0, 0.25
AUTO_LIMIT_DB = 12.0
PEAK_CEILING = 10 ** (-1 / 20)  # -1 dBFS: neither volume mode raises a peak above it


def frame_db(x: torch.Tensor, sr: int) -> torch.Tensor:
    fr = int(FRAME * sr)
    k = x.shape[0] // fr
    return 20 * torch.log10(x[:k * fr].double().reshape(k, fr).pow(2).mean(1).sqrt() + 1e-12)


def in_phase(w: torch.Tensor) -> torch.Tensor:
    """`w` [..., 2, T] with its second channel's polarity flipped when its channels are opposed -- L - R holds more than twice the energy of
    L + R: their mean, what CosyVoice3 hears, would cancel the voice; else (mono, in phase, uncorrelated, silence) `w` itself."""
    if w.shape[-2] != 2:
        return w
    left, right = w[..., 0, :].double(), w[..., 1, :].double()
    if float((left - right).pow(2).sum()) <= 2 * float((left + right).pow(2).sum()):
        return w
    return w * w.new_tensor([[1.0], [-1.0]])


def power_mono(w: torch.Tensor) -> torch.Tensor:
    """[C, T] -> [T] float64: per sample, the RMS of the channels -- its level is the channels' mean power (a voice reads the same
    wherever it is panned at constant power; mono and dual mono: their samples' magnitude)."""
    return w.double().pow(2).mean(0).sqrt()


def speech_regions(x: torch.Tensor, sr: int) -> list:
    """Speech intervals [start, end] in seconds of a mono waveform."""
    active = (frame_db(x, sr) > THRESHOLD_DB).tolist()
    regions, i = [], 0
    while i < len(active):
        if active[i]:
            j = i
            while j < len(active) and active[j]:
                j += 1
            regions.append([i * FRAME, j * FRAME])
            i = j
        else:
            i += 1
    merged = []
    for r in regions:
        if merged and r[0] - merged[-1][1] < MIN_SILENCE:
            merged[-1][1] = r[1]
        else:
            merged.append(r)
    return [r for r in merged if r[1] - r[0] >= MIN_SPEECH]


def silences(regions: list, duration: float) -> list:
    edges = [0.0] + [t for r in regions for t in r] + [duration]
    return [(edges[i], edges[i + 1]) for i in range(0, len(edges), 2) if edges[i + 1] - edges[i] >= MIN_SILENCE]


def restore_silences(out: torch.Tensor, regions: list, duration: float) -> torch.Tensor:
    """The conversion fitted to the Target duration, with the Target's silences (>= 150 ms) set back to digital silence."""
    n = round(duration * SR)
    y = out.new_zeros(n)
    y[:min(n, out.shape[0])] = out[:n]
    env = frame_db(y, SR)
    gate = torch.ones(n)
    fade = int(FADE * SR)
    for s, e in silences(regions, duration):
        tail = 0.0
        if s > 0:  # keep the converted tail of the previous speech while audible (a 50 ms window, so short dips do not end it)
            i = round(s / FRAME)
            while tail < TAIL_MAX and i < env.shape[0] and bool((env[i:i + 5] > TAIL_DB).any()):
                tail += FRAME
                i += 1
            tail = max(tail, GUARD)
        a, b = round((s + tail) * SR), round((e - (GUARD if e < duration else 0)) * SR)
        if b - a <= 2 * fade:
            continue
        g = torch.zeros(b - a)
        if a > 0:
            g[:fade] = torch.linspace(1, 0, fade)
        if b < n:
            g[-fade:] = torch.linspace(0, 1, fade)
        gate[a:b] = g
    return y * gate


def auto_volume(y: torch.Tensor, target: torch.Tensor, target_sr: int, regions: list) -> tuple:
    """One gain per Target speech region: Target RMS / conversion RMS on that region, bounded to +-12 dB, then lowered so the peak of
    the samples it scales stays <= -1 dBFS. A region's gain runs from 40 ms before its onset to 40 ms before the next onset, with
    10 ms ramps between gains. Returns (audio, gains in dB)."""
    if not regions:
        return y, []
    fade = int(FADE * SR)
    bounds = [0] + [round(max(r[0] - GUARD, 0.0) * SR) for r in regions[1:]] + [y.shape[0]]
    gains = []
    for k, (a, b) in enumerate(regions):
        t = target[round(a * target_sr):round(b * target_sr)].double()
        c = y[round(a * SR):round(b * SR)].double()
        rms_c = float(c.pow(2).mean().sqrt()) if c.numel() else 0.0
        g = float(t.pow(2).mean().sqrt()) / rms_c if rms_c > 0 else 1.0
        g = min(max(g, 10 ** (-AUTO_LIMIT_DB / 20)), 10 ** (AUTO_LIMIT_DB / 20))
        peak = float(y[max(bounds[k] - fade, 0):bounds[k + 1]].abs().max())
        if peak * g > PEAK_CEILING:
            g = PEAK_CEILING / peak
        gains.append(g)
    curve = torch.empty_like(y)
    for k, g in enumerate(gains):
        curve[bounds[k]:bounds[k + 1]] = g
        if k:
            a = max(bounds[k] - fade, 0)
            curve[a:bounds[k]] = torch.linspace(gains[k - 1], g, bounds[k] - a)
    return y * curve, [20 * torch.log10(torch.tensor(g)).item() for g in gains]


# Preserve Original (validated by listening tests):the Original voice's position every FRAME, from the energies of its
# voice band in POSITION_WINDOW Hann windows, over its speech only (speech_regions, digital silence left out), left and right energies
# smoothed (zero-phase, POSITION_TAU) before the angle; held through its silences.
STEREO_MODES = ("Center", "Preserve Original")
POSITION_WINDOW, POSITION_BAND, POSITION_TAU = 0.04, (200.0, 5000.0), 0.04


def _smooth(v: np.ndarray) -> np.ndarray:
    """A one-pole low-pass of time constant POSITION_TAU run forward then backward (no lag), starting settled on its first value."""
    a = math.exp(-FRAME / POSITION_TAU)
    b, den = [1 - a], [1, -a]
    zi = lfilter_zi(b, den)
    v = lfilter(b, den, v, zi=zi * v[0])[0][::-1]
    return lfilter(b, den, v, zi=zi * v[0])[0][::-1]


def _position(original: torch.Tensor, sr: int) -> np.ndarray | None:
    """The angle (0 left, pi / 4 centre, pi / 2 right) of a [2, T] voice every FRAME; None without any speech."""
    hop, win = round(FRAME * sr), round(POSITION_WINDOW * sr)
    k = original.shape[-1] // hop
    spec = torch.stft(original.float(), win, hop, win, torch.hann_window(win, periodic=False), center=True, pad_mode="constant", return_complex=True)
    f = torch.fft.rfftfreq(win, 1 / sr)
    energy = spec[:, (f >= POSITION_BAND[0]) & (f <= POSITION_BAND[1]), :k].abs().pow(2).sum(1).double().numpy()  # [2, k]
    speech = np.zeros(k, bool)
    for a, b in speech_regions(in_phase(original).double().mean(0), sr):
        speech[round(a / FRAME):round(b / FRAME)] = True
    weight = (speech & (energy.sum(0) > 0)).astype(np.float64)  # a frame of digital silence is never a position
    left, right = _smooth(energy[0] * weight), _smooth(energy[1] * weight)
    valid = (_smooth(weight) > 0.01) & (left + right > 0)  # speech energy reaches it through the smoothing
    if not valid.any():
        return None
    frames = np.arange(k)
    return np.interp(frames, frames[valid], np.arctan2(np.sqrt(right), np.sqrt(left))[valid])


def preserve_position(converted: dict, original: dict) -> dict:
    """The conversion (`converted`: the mono conversion on 2 identical channels, on the Original voice's timeline) placed where `original` (the
    Original voice as the model takes it: after its section, its channels kept) is, at constant power: L = sqrt(2) cos(theta) y, R = sqrt(2)
    sin(theta) y -- L^2 + R^2 = 2 y^2, the centre L = R = y. Gains only: no delay, filter or added width. Peaks above -1 dBFS are lowered on
    both channels, never below the conversion's own peak (a centred voice keeps every sample). Mono, exact dual mono or no speech: the very
    same AUDIO."""
    w = original["waveform"][0]
    if w.shape[0] == 1 or torch.equal(w[0], w[1]):
        return converted
    theta = _position(w.cpu(), original["sample_rate"])  # a NumPy analysis: a CUDA AUDIO is read on the CPU
    if theta is None:
        return converted
    y, rate = converted["waveform"][0, 0].double().numpy(), converted["sample_rate"]
    theta = np.interp(np.arange(y.shape[0]) / rate, np.arange(theta.shape[0]) * FRAME, theta)  # frame k is centred on k * FRAME
    out = np.stack([np.cos(theta), np.sin(theta)]) * (math.sqrt(2) * y)
    need = np.minimum(1.0, np.maximum(PEAK_CEILING, np.abs(y)) / np.maximum(np.abs(out).max(0), 1e-30))
    if need.min() < 1:  # 10 ms min-hold then 10 ms average: lowered smoothly, never above what each sample needs
        hold = round(0.01 * rate)
        out *= uniform_filter1d(minimum_filter1d(need, 2 * hold + 1), hold)
    return {"waveform": torch.from_numpy(out).to(converted["waveform"].dtype)[None], "sample_rate": rate}


def conversion_key(model_id: str, speech: tuple, voice: tuple) -> str:
    """What a conversion depends on: the loaded model's verified hashes and the exact mono samples (and rates) of the speech and the voice."""
    h = hashlib.sha256(model_id.encode())
    for samples, rate in (speech, voice):
        h.update(f"|{rate}|{samples.shape[-1]}|".encode())
        h.update(samples.contiguous().numpy().tobytes())
    return h.hexdigest()
