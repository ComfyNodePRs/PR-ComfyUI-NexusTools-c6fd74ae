"""De-Plosive: reduces microphone pops (plosive bursts) in speech. The offline twin of web/nexustools_deplosive_processor.js (the live
AudioWorklet): same constants, same arithmetic order, same decisions; the dev test suite's support/de_plosive_cases.json holds what both must give.

Detector (linked: one decision for every channel), at 1 ms steps: each channel through a 20 Hz high-pass ("broad") then a 60 Hz low-pass
("low"); fast (5 ms) and slow (300 ms; a running mean for its first 300 ms) powers of low, fast power of broad. A pop = on any channel, low
above the floor, low rising Sensitivity's dB over its slow reference (16 -> 8 dB) and low at least Sensitivity's share of broad (0.2 -> 0).
A run longer than 120 ms is ignored until it ends. Its envelope (0..1): attack 0.5 ms, hold 15 ms, release 30 ms, ramped per sample.
Treatment: the input and a 4th-order Butterworth high-pass at Frequency Limit (two biquads, Q 0.5412 then 1.3066) that runs all the time,
crossfaded by Strength x envelope: y = x + wet * (hp - x), wet = (1 - 10 ** (-Strength * 36 / 20)) x envelope -- 50 % = 18 dB deep.
Outside a pop the output IS the input. While the crossfade is partial, the blend dips near the cutoff (the two paths' phases differ).
Lookahead 10 ms: live, the output is the input 10 ms late; here it is compensated (same length, same timing).
"""

import math

import numpy as np
import torch
from scipy.signal import lfilter

DET_HZ = (20.0, 60.0)
FAST_MS, SLOW_MS, HOP_MS = 5.0, 300.0, 1.0
LOOKAHEAD_MS, ATTACK_MS, HOLD_MS, RELEASE_MS, MAX_TRIGGER_MS = 10.0, 0.5, 15.0, 30.0, 120.0
FLOOR_DB = -70.0
RISE_DB = (16.0, 8.0)  # Sensitivity 0 -> 1
SHARE = (0.2, 0.0)  # Sensitivity 0 -> 1
DEPTH_DB = 36.0  # Strength 1
HP_Q = (0.5411961001461969, 1.3065629648763766)  # 4th-order Butterworth: 1 / (2 cos(pi/8)), 1 / (2 cos(3 pi/8))
FREQUENCY_LIMIT_HZ = (80.0, 350.0)
CHUNK = 1 << 18  # samples per pass: memory stays flat whatever the length


def round_half_up(v: float) -> int:
    """JavaScript's Math.round (Python's round() is half-even: 10 ms at 44.1 kHz = 441, 0.5 ms cases differ)."""
    return math.floor(v + 0.5)


def lookahead_samples(rate: int) -> int:
    return round_half_up(rate * LOOKAHEAD_MS / 1000)


def wet_of(strength: float) -> float:
    return 1 - 10 ** (-strength * DEPTH_DB / 20)


def rbj(kind: str, f: float, rate: int, q: float) -> tuple:
    w0 = 2 * math.pi * f / rate
    cs, al = math.cos(w0), math.sin(w0) / (2 * q)
    b = [(1 - cs) / 2, 1 - cs, (1 - cs) / 2] if kind == "lp" else [(1 + cs) / 2, -(1 + cs), (1 + cs) / 2]
    a0 = 1 + al
    return [v / a0 for v in b], [1.0, -2 * cs / a0, (1 - al) / a0]


def _envelope(x: np.ndarray, rate: int, sensitivity: float) -> np.ndarray:
    """x (C, M) float64 -> the envelope at the end of each complete 1 ms hop (M // hop values)."""
    hop = max(1, round_half_up(rate * HOP_MS / 1000))
    hop_s = hop / rate
    one = lambda ms: 1 - math.exp(-1 / (ms / 1000 * rate))
    a_fast, a_slow = one(FAST_MS), one(SLOW_MS)
    att, rel = math.exp(-hop_s / (ATTACK_MS / 1000)), math.exp(-hop_s / (RELEASE_MS / 1000))
    hold_n, max_run = round_half_up(HOLD_MS / 1000 / hop_s), round_half_up(MAX_TRIGGER_MS / 1000 / hop_s)
    floor = 10 ** (FLOOR_DB / 10)
    rise_thr = 10 ** ((RISE_DB[0] + (RISE_DB[1] - RISE_DB[0]) * sensitivity) / 10)
    share_thr = SHARE[0] + (SHARE[1] - SHARE[0]) * sensitivity
    hp, lp = rbj("hp", DET_HZ[0], rate, 1 / math.sqrt(2)), rbj("lp", DET_HZ[1], rate, 1 / math.sqrt(2))
    smooth = ([a_fast], [1.0, -(1 - a_fast)])
    slow = ([a_slow], [1.0, -(1 - a_slow)])
    c = x.shape[0]
    z_hp, z_lp, z_lf, z_bf = np.zeros((c, 2)), np.zeros((c, 2)), np.zeros((c, 1)), np.zeros((c, 1))
    ls_last, n = np.zeros(c), 0
    step = hop * max(1, CHUNK // hop)  # whole hops: each chunk's hop ends at the same places
    trig = []
    for s0 in range(0, x.shape[1] - x.shape[1] % hop, step):
        part = x[:, s0:min(s0 + step, x.shape[1] - x.shape[1] % hop)]
        broad, z_hp = lfilter(*hp, part, axis=-1, zi=z_hp)
        low, z_lp = lfilter(*lp, broad, axis=-1, zi=z_lp)
        pl = low * low
        lf, z_lf = lfilter(*smooth, pl, axis=-1, zi=z_lf)
        bf, z_bf = lfilter(*smooth, broad * broad, axis=-1, zi=z_bf)
        ls = np.empty_like(pl)
        k = 0
        while k < pl.shape[1] and 1 / (n + 1) > a_slow:  # warm-up: the running mean of what was heard since the start
            ls_last = ls_last + (pl[:, k] - ls_last) * (1 / (n + 1))
            ls[:, k] = ls_last
            k += 1
            n += 1
        if k < pl.shape[1]:
            ls[:, k:] = lfilter(*slow, pl[:, k:], axis=-1, zi=((1 - a_slow) * ls_last)[:, None])[0]
            ls_last = ls[:, -1].copy()
            n += pl.shape[1] - k
        ends = np.arange(hop - 1, part.shape[1], hop)
        lf_h, ls_h, bf_h = lf[:, ends], ls[:, ends], bf[:, ends]
        cond = (lf_h >= floor) & (lf_h >= np.maximum(ls_h, floor) * rise_thr) & (lf_h >= np.maximum(bf_h, floor) * share_thr)
        trig += cond.any(axis=0).tolist()
    env = np.zeros(len(trig))
    r, hold, run = 0.0, 0, 0
    for h, on in enumerate(trig):
        t = 0.0
        if on:
            run += 1
            if run <= max_run:
                t = 1.0
        else:
            run = 0
        if t > r:
            r = t + (r - t) * att
            hold = hold_n
        elif hold > 0:
            hold -= 1
        else:
            r = t + (r - t) * rel
            if r < 1e-3:
                r = 0.0
        env[h] = r
    return env


def _process(x: np.ndarray, rate: int, sensitivity: float, strength: float, frequency_limit: float) -> np.ndarray:
    """x (C, N) float64 -> the treated copy, compensated: the detector hears the lookahead's samples (silence after the end)."""
    la = lookahead_samples(rate)
    hop = max(1, round_half_up(rate * HOP_MS / 1000))
    env = _envelope(np.concatenate([x, np.zeros((x.shape[0], la))], axis=1), rate, sensitivity)
    wp = np.concatenate([[0.0, 0.0], env])  # in hop j the envelope ramps from hop j-2's value to hop j-1's
    wet = wet_of(strength)
    sections = [rbj("hp", frequency_limit, rate, q) for q in HP_Q]
    zi = [np.zeros((x.shape[0], 2)) for _ in sections]
    y = np.empty_like(x)
    for s0 in range(0, x.shape[1], CHUNK):
        part = x[:, s0:s0 + CHUNK]
        h = part
        for i, (b, a) in enumerate(sections):
            h, zi[i] = lfilter(b, a, h, axis=-1, zi=zi[i])
        n = np.arange(s0, s0 + part.shape[1]) + la
        j, i = n // hop, n % hop
        w = wp[j] + (wp[j + 1] - wp[j]) * (i + 1) / hop
        y[:, s0:s0 + part.shape[1]] = part + (wet * w) * (h - part)
    return y


def process_de_plosive(audio: dict, params: dict) -> dict:
    """De-Plosive on every item of the AUDIO batch (each item's channels linked); Strength 0: the very same AUDIO. Same length, rate and
    channels; never normalized or clamped."""
    if params["strength"] == 0:
        return audio
    w = audio["waveform"]
    x = w.detach().to("cpu", torch.float64).numpy()
    rate = audio["sample_rate"]
    y = np.stack([_process(item, rate, params["sensitivity"], params["strength"], params["frequency_limit"]) for item in x])
    return {"waveform": torch.from_numpy(y).to(device=w.device, dtype=w.dtype), "sample_rate": rate}


def de_plosive_params(params) -> dict:
    """{"sensitivity": 0..1, "strength": 0..1, "frequency_limit": 80..350 Hz}; ValueError names the first bad one."""
    p = params if isinstance(params, dict) else {}
    out = {}
    for key, (low, high), unit in (("sensitivity", (0.0, 1.0), ""), ("strength", (0.0, 1.0), ""), ("frequency_limit", FREQUENCY_LIMIT_HZ, " Hz")):
        v = p.get(key)
        if isinstance(v, bool) or not isinstance(v, (int, float)) or not math.isfinite(v) or not low <= v <= high:
            raise ValueError(f"De-Plosive needs {key} from {low:g} to {high:g}{unit}, got {v!r}")
        out[key] = float(v)
    return out
