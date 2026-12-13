"""Cinematic effects: Tone, Device, Noise, Signal, Radio Events, Space, Reverse Reverb, Echo, Modulation, Pitch Shift and Perspective. The
offline twins of web/nexustools_cinematic_dsp.js (the live AudioWorklet DSP): same equations, same arithmetic order; the dev test suite's
support/cinematic_fx_cases.json holds what both must give (research and listening: research/cinematic_fx).

Every effect runs on (channels, samples) float64 arrays. Seeded noise, LFOs, sample-and-hold, motion and timed events are functions of the
ABSOLUTE sample index (`at`: the index of the first sample, 0 offline; the live playback position after a seek), so a run, a Continue and a
live seek give the same pattern. Channel count and length are kept; nothing is normalized, limited or clipped but by a clipper (Device
Clip). A tail (reverb, echo, radio end sounds, Doppler delay) is declared by tail_seconds: fx_chain.apply_fx_chain pads the input with it and
either keeps the timeline (cut back, a 10 ms fade where a tail is cut) or, with an effect's Extend Duration on, keeps the tail.

Filters are RBJ / W3C Audio EQ Cookbook biquads in direct form II transposed (scipy lfilter), Butterworth as cascaded biquads (Q 0.7071; 4th
order 0.5412 then 1.3066). Choices are numbers (their index); the editor shows their names.
"""

import functools
import math
import os

import folder_paths
import numpy as np
import torch
import torchaudio
from comfy_extras.nodes_audio import load
from scipy import signal as sps

from . import compressor, saturation

C_SOUND = 343.0
RADIO_LOOKAHEAD_S = 0.35  # Radio Events: how far ahead it reads (its live latency): the start sounds before an onset, the end of a segment
IR_MAX_S = 12.0
IR_MAX_IMAGES = 200000
SWELL_MAX_S = 3.0

NOISE_KINDS = ("static", "hiss", "crackle", "hum", "interference", "feedback", "tone", "rumble")
SIGNAL_KINDS = ("dropout", "fading", "packet_loss", "glitch", "signal_lost", "tuning")
MOD_KINDS = ("chorus", "flanger", "vibrato", "tremolo", "ring", "wow")


def db(v):
    return 10 ** (v / 20)


# --- counter-based noise: the same value for the same (seed, stream, absolute index) here and in JavaScript (Math.imul) --------------------

def hash32(x):
    x = np.asarray(x).astype(np.uint32)
    with np.errstate(over="ignore"):
        x = x ^ (x >> np.uint32(16))
        x = x * np.uint32(0x7FEB352D)
        x = x ^ (x >> np.uint32(15))
        x = x * np.uint32(0x846CA68B)
        x = x ^ (x >> np.uint32(16))
    return x


def uniform(seed, stream, idx):
    """[-1, 1) for each absolute index."""
    with np.errstate(over="ignore"):
        key = hash32(np.uint32(int(seed) & 0xFFFFFFFF) * np.uint32(0x9E3779B1) + np.uint32(stream))
        h = hash32(np.asarray(idx, dtype=np.int64).astype(np.uint32) + key)
    return h.astype(np.float64) / 2147483648.0 - 1.0


def indices(n, at):
    return np.arange(at, at + n, dtype=np.int64)


# --- filters --------------------------------------------------------------------------------------------------------------------------------

def biquad(kind, f, gain_db, q, rate):
    """(b, a) normalized by a0. kind: lowpass, highpass, peak, lowshelf, highshelf (shelves: S = 1)."""
    w0 = 2 * math.pi * f / rate
    cw, sw = math.cos(w0), math.sin(w0)
    if kind in ("lowpass", "highpass"):
        al = sw / (2 * q)
        b = [(1 - cw) / 2, 1 - cw, (1 - cw) / 2] if kind == "lowpass" else [(1 + cw) / 2, -(1 + cw), (1 + cw) / 2]
        a = [1 + al, -2 * cw, 1 - al]
    elif kind == "peak":
        A = 10 ** (gain_db / 40)
        al = sw / (2 * q)
        b = [1 + al * A, -2 * cw, 1 - al * A]
        a = [1 + al / A, -2 * cw, 1 - al / A]
    else:
        A = 10 ** (gain_db / 40)
        s = 2 * math.sqrt(A) * (sw / 2 * math.sqrt(2))
        if kind == "lowshelf":
            b = [A * ((A + 1) - (A - 1) * cw + s), 2 * A * ((A - 1) - (A + 1) * cw), A * ((A + 1) - (A - 1) * cw - s)]
            a = [(A + 1) + (A - 1) * cw + s, -2 * ((A - 1) + (A + 1) * cw), (A + 1) + (A - 1) * cw - s]
        else:
            b = [A * ((A + 1) + (A - 1) * cw + s), -2 * A * ((A - 1) + (A + 1) * cw), A * ((A + 1) + (A - 1) * cw - s)]
            a = [(A + 1) - (A - 1) * cw + s, 2 * ((A - 1) - (A + 1) * cw), (A + 1) - (A - 1) * cw - s]
    return [v / a[0] for v in b], [1.0, a[1] / a[0], a[2] / a[0]]


BUTTER_Q = {2: (math.sqrt(0.5),), 4: (0.5411961001461969, 1.3065629648763766)}


def sections(kind, f, rate, order=2):
    """The biquads of a Butterworth low / high-pass ([] when off: f 0, or a low-pass at or above 0.45 x the rate)."""
    if not f or (kind == "lowpass" and f >= 0.45 * rate):
        return []
    return [biquad(kind, min(f, 0.45 * rate), 0, q, rate) for q in BUTTER_Q[4 if order >= 3 else 2]]


def run(x, secs):
    for b, a in secs:
        x = sps.lfilter(b, a, x, axis=-1)
    return x


def butter(x, rate, kind, f, order=2):
    return run(x, sections(kind, f, rate, order))


def eq(x, rate, kind, f, gain_db, q=0.707):
    if not f or not gain_db:
        return x
    return run(x, [biquad(kind, min(f, 0.45 * rate), gain_db, q, rate)])


def onepole_lp(x, rate, f):
    """First-order bilinear low-pass at f."""
    k = math.tan(math.pi * min(f, 0.45 * rate) / rate)
    b0 = k / (1 + k)
    return sps.lfilter([b0, b0], [1.0, (k - 1) / (k + 1)], x, axis=-1)


def smooth(x, rate, ms):
    """One-pole smoothing: y = (1 - a) x + a y[-1], a = exp(-1 / (ms/1000 x rate))."""
    a = math.exp(-1 / (ms / 1000 * rate))
    return sps.lfilter([1 - a], [1.0, -a], x, axis=-1)


def envelope_db(x, rate, ms):
    return 10 * np.log10(smooth((x * x).mean(0), rate, ms) + 1e-20)


def read_delayed(x, d):
    """y[c, n] = x[c, n - d[n]] (d: samples, >= 0, fractional; before the buffer: silence), linear interpolation."""
    n = x.shape[-1]
    pos = np.arange(n) - d
    k = np.floor(pos).astype(np.int64)
    t = pos - k
    pad = np.concatenate([np.zeros((x.shape[0], 1)), x, np.zeros((x.shape[0], 1))], axis=-1)
    return pad[:, np.clip(k + 1, 0, n + 1)] * (1 - t) + pad[:, np.clip(k + 2, 0, n + 1)] * t


def _prod(fn, x, rate, p):
    return fn({"waveform": torch.from_numpy(np.ascontiguousarray(x)[None]), "sample_rate": rate}, p)["waveform"][0].numpy()


# --- Tone ---------------------------------------------------------------------------------------------------------------------------------

def tone(x, rate, p, at=0):
    """The FX's own tone shaper (never the user EQ): Low Cut, Warmth (low shelf 150 Hz), Mud (peak 350 Hz), Presence (peak 4 kHz), Air (high
    shelf 11 kHz), Output."""
    y = butter(x, rate, "highpass", p["low_cut_hz"], 2)
    y = eq(y, rate, "lowshelf", 150, p["warmth_db"])
    y = eq(y, rate, "peak", 350, p["mud_db"], 1.0)
    y = eq(y, rate, "peak", 4000, p["presence_db"], 0.9)
    y = eq(y, rate, "highshelf", 11000, p["air_db"])
    return y * db(p["output_db"])


# --- Device -------------------------------------------------------------------------------------------------------------------------------

def device(x, rate, p, at=0):
    """A loudspeaker / device: Mono, its band (Low / High Cut, Slope), two resonances, Squash (a compressor), Drive (the Saturation's
    waveshaper), Clip, sample-rate reduction (sample and hold, then the band it leaves), mu-law (8 bits) and bit reduction, Output."""
    y = np.repeat(x.mean(0, keepdims=True), x.shape[0], 0) if p["mono"] >= 0.5 else x
    order = 4 if p["order"] >= 3 else 2
    y = butter(y, rate, "highpass", p["low_cut_hz"], order)
    y = butter(y, rate, "lowpass", p["high_cut_hz"], order)
    y = eq(y, rate, "peak", p["res_hz"], p["res_db"], p["res_q"])
    y = eq(y, rate, "peak", p["res2_hz"], p["res2_db"], p["res_q"])
    if p["squash"] > 0:
        s = p["squash"]
        y = _prod(compressor.process_compressor, y, rate, {"threshold_db": -20 - 14 * s, "ratio": 1 + 7 * s, "attack_ms": 3.0, "release_ms": 80.0, "knee_db": 6.0, "makeup_db": 0.0})
    if p["drive_db"] > 0:
        y = _prod(saturation.process_saturation, y, rate, {"drive_db": p["drive_db"], "mix": 1.0, "output_db": 0.0})
    if p["clip_db"] < 0:
        c = db(p["clip_db"])
        y = np.clip(y, -c, c)
    if p["rate_hz"] > 0:
        r = p["rate_hz"]
        hold = np.floor(indices(y.shape[-1], at) * (r / rate)).astype(np.int64)
        first = np.flatnonzero(np.concatenate([[True], hold[1:] != hold[:-1]]))
        y = np.repeat(y[:, first], np.diff(np.append(first, y.shape[-1])), axis=-1)
        y = butter(y, rate, "lowpass", 0.45 * r, 4)
    if p["mulaw"] >= 0.5:
        mu = 255.0
        e = np.sign(y) * np.log1p(mu * np.minimum(np.abs(y), 1)) / math.log1p(mu)
        e = np.round(e * 127) / 127
        y = np.sign(e) * np.expm1(np.abs(e) * math.log1p(mu)) / mu
    if p["bits"] >= 1:
        q = 2 ** (round(p["bits"]) - 1)
        y = np.round(y * q) / q
    return y * db(p["output_db"])


# --- Noise --------------------------------------------------------------------------------------------------------------------------------

def noise_raw(kind, channels, rate, at, n, seed, color, freq, density):
    i = indices(n, at)
    t = i / rate
    ch = lambda s: np.stack([uniform(seed, s + 7 * c, i) for c in range(channels)])
    if kind == "static":
        return butter(butter(ch(1), rate, "highpass", 300, 2), rate, "lowpass", color, 2)
    if kind == "hiss":
        return butter(butter(ch(2), rate, "highpass", 2500, 2), rate, "lowpass", 12000, 2)
    if kind == "crackle":
        u = (ch(3) + 1) / 2
        imp = np.where(u < density / rate, ch(4), 0.0)
        return butter(smooth(imp, rate, 0.25), rate, "highpass", 800, 2)
    if kind == "hum":
        h = sum(a * np.sin(2 * math.pi * k * freq * t) for k, a in enumerate((1, 0.5, 0.35, 0.2, 0.15, 0.1), 1))
        return np.repeat(h[None], channels, 0)
    if kind == "interference":  # TDMA buzz: 217 Hz bursts, in on / off windows of 0.7 s
        gate = (np.mod(t * 217.0, 1.0) < 0.125).astype(np.float64)
        on = smooth((uniform(seed, 5, np.floor(t / 0.7).astype(np.int64)) > -0.2).astype(np.float64), rate, 4)
        return np.repeat(butter(butter(gate * on, rate, "highpass", 200, 2), rate, "lowpass", 4000, 2)[None], channels, 0)
    if kind == "tone":
        return np.repeat(np.sin(2 * math.pi * freq * t)[None], channels, 0)
    if kind == "rumble":
        return butter(butter(ch(6), rate, "lowpass", 90, 4), rate, "highpass", 20, 2) * (1 + 0.3 * np.sin(2 * math.pi * 0.23 * t))
    raise ValueError(kind)


@functools.lru_cache(maxsize=64)
def noise_scale(kind, rate, seed, color, freq, density):
    """1 / the generator's level over its first second (crackle: its peak, an impulsive sound; others: RMS)."""
    probe = noise_raw(kind, 1, rate, 0, rate, seed, color, freq, density)
    return 1 / max(np.abs(probe).max() if kind == "crackle" else np.sqrt((probe ** 2).mean()), 1e-12)


def noise(x, rate, p, at=0, active=None):
    """An added noise or artifact (seeded). Level: its RMS in dBFS (Crackle and Feedback: their peak). Follow: how much it plays only under
    the sound (above Threshold). `active`: 0..1 per sample, where its owner's audio is active (fx_chain.active_gain: its regions, its
    timeline) -- never its amplitude; None: everywhere."""
    kind, n = NOISE_KINDS[int(p["kind"])], x.shape[-1]
    seed = int(p["seed"])
    if kind == "feedback":  # a howl building while the input is loud: a synthetic tone, never a real loop (it cannot run away)
        drive = smooth(np.clip((envelope_db(x, rate, 300) - p["threshold_db"]) / 12, 0, 1), rate, 400) ** 2
        t = indices(n, at) / rate
        return x + db(p["level_db"]) * drive * np.sin(2 * math.pi * p["freq_hz"] * t + 0.4 * np.sin(2 * math.pi * 5.1 * t))
    g = noise_raw(kind, x.shape[0], rate, at, n, seed, p["color_hz"], p["freq_hz"], p["density"]) * noise_scale(kind, rate, seed, p["color_hz"], p["freq_hz"], p["density"])
    if kind == "tone" and p["decay_s"] > 0:
        g = g * np.exp(-(indices(n, at) / rate) / p["decay_s"])
    if p["follow"] > 0:
        on = smooth((envelope_db(x, rate, 50) > p["threshold_db"]).astype(np.float64), rate, 60)
        g = g * ((1 - p["follow"]) + p["follow"] * on)
    return x + g * db(p["level_db"]) * (1 if active is None else active)


# --- Signal -------------------------------------------------------------------------------------------------------------------------------

def _ramped(mask_of, n, at, rate):
    """A 0..1 gain from mask_of(absolute indices), its edges smoothed over 3 ms (a moving average read on both sides: seek-exact)."""
    r = max(1, int(0.003 * rate))
    m = mask_of(indices(n + 2 * r, at - r))
    return np.convolve(m, np.ones(r) / r, "same")[r:r + n]


def signal(x, rate, p, at=0, active=None):
    """Transmission losses (seeded): Dropout, Fading, Packet Loss, Glitch, Signal Lost, Radio Tuning (its whistle and static where `active`:
    as noise's)."""
    kind, n, seed = SIGNAL_KINDS[int(p["kind"])], x.shape[-1], int(p["seed"])
    L = max(1, int(p["length_ms"] / 1000 * rate))
    if kind == "dropout":
        prob, floor = p["rate"] * L / rate, db(-p["depth_db"])
        return x * _ramped(lambda i: np.where((uniform(seed, 11, i // L) + 1) / 2 < prob, floor, 1.0), n, at, rate)
    if kind == "fading":
        knot = rate / p["rate"]
        i = indices(n, at)
        k = np.floor(i / knot).astype(np.int64)
        w = 0.5 - 0.5 * np.cos(math.pi * (i / knot - k))
        a, b = (-p["depth_db"] * (uniform(seed, 12, kk) + 1) / 2 for kk in (k, k + 1))
        return x * db(a * (1 - w) + b * w)
    if kind == "packet_loss":  # bursty loss of whole frames; concealed by the previous frame repeated, softer (a second loss in a row: silence)
        prob = p["loss"]
        fr = indices(n, at) // L
        lost = lambda f: ((uniform(seed, 13, f) + 1) / 2 < prob) | (((uniform(seed, 13, f - 1) + 1) / 2 < prob) & ((uniform(seed, 14, f) + 1) / 2 < 0.5))
        now = lost(fr)
        prev = np.zeros_like(x)
        prev[:, L:] = x[:, :-L] if n > L else 0
        return np.where(now[None], prev * 0.5 * np.where(lost(fr - 1), 0.0, 1.0)[None], x)
    if kind == "glitch":  # stutter: the slot's first quarter repeated, coarsely quantized
        i = indices(n, at)
        slot = i // L
        hit = (uniform(seed, 15, slot) + 1) / 2 < p["rate"] * L / rate
        grain = max(1, L // 4)
        within = i - slot * L
        src = np.arange(n) - within + within % grain
        held = np.where(src[None] >= 0, x[:, np.clip(src, 0, n - 1)], 0.0)
        return np.where(hit[None], np.round(held * 64) / 64, x)
    if kind == "signal_lost":  # more and more 30 ms losses over 0.8 s, then nothing from Lost At
        cut, slot = p["at_s"] * rate, max(1, int(0.03 * rate))
        def mask(i):
            ramp = np.clip((i - (cut - 0.8 * rate)) / (0.8 * rate), 0, 1)
            return np.where((i >= cut) | ((uniform(seed, 16, i // slot) + 1) / 2 < ramp), 0.0, 1.0)
        return x * _ramped(mask, n, at, rate)
    if kind == "tuning":  # until Tuned At: band-passed, a falling heterodyne whistle and static, clearing smoothly
        t = indices(n, at) / rate
        c = np.clip(t / max(p["at_s"], 1e-3), 0, 1)
        c = c * c * (3 - 2 * c)
        bp = butter(butter(x, rate, "highpass", 700, 2), rate, "lowpass", 2200, 2)
        whistle = np.sin(2 * math.pi * np.cumsum(40 + 2600 * (1 - c) ** 2) / rate)
        stat = butter(np.stack([uniform(seed, 17 + 7 * ch, indices(n, at)) for ch in range(x.shape[0])]), rate, "lowpass", 5000, 2)
        return c * x + (1 - c) * (0.6 * bp + db(p["level_db"]) * (0.5 * whistle + 1.5 * stat) * (1 if active is None else active))
    raise ValueError(kind)


# --- Radio Events -----------------------------------------------------------------------------------------------------------------------

def _burst(rate, parts, ramp_ms=3):
    out = []
    for f, ms in parts:
        t = np.arange(int(ms / 1000 * rate)) / rate
        out.append(np.sin(2 * math.pi * f * t) * np.minimum(1, np.minimum(t, t[::-1]) / (ramp_ms / 1000)))
    return np.concatenate(out)


def _click(rate, seed, f, tau_ms, stream):
    t = np.arange(int(0.012 * rate)) / rate
    c = np.exp(-t / (tau_ms / 1000)) * (0.6 * np.sin(2 * math.pi * f * t) + 0.4 * uniform(seed, stream, np.arange(len(t)))) + 0.5 * np.exp(-t / 0.004) * np.sin(2 * math.pi * 150 * t)
    return c / np.abs(c).max()


def _squelch(rate, seed, ms, stream, attack_ms=2, release_ms=40):
    t = np.arange(int(ms / 1000 * rate)) / rate
    e = np.minimum(1, t / (attack_ms / 1000)) * np.minimum(1, t[::-1] / (release_ms / 1000))
    s = butter(butter(uniform(seed, stream, np.arange(len(t))), rate, "highpass", 600, 2), rate, "lowpass", 6000, 2) * e
    return s / np.abs(s).max()


# Roger Beep's CB sets (choices 2.. in this order): their beep resynthesized from a recording of each -- the tone's frequency (Hz) and level
# (% of its peak) every ROGER_FRAME_S, harmonics 2-5 (amplitude re the fundamental, phase). Data only: no recording ships with NexusTools.
ROGER_FRAME_S = 0.005
ROGER_BEEPS = {
    "Globephone GS-480DX": ((754, 754, 759, 766, 767, 758, 748, 740, 742, 750, 757, 759, 757, 753, 752, 752, 753, 754, 754, 754, 754, 753, 753, 753, 754, 754, 753, 752, 752, 752, 753, 754, 754, 751, 750, 752, 754, 754, 753, 753, 753, 754, 753, 752, 753, 753, 753, 752, 751, 751, 752, 754, 755, 754, 752, 748, 746, 751, 771, 783, 757, 748, 739, 737, 751, 760, 760, 758, 758, 759, 758, 753, 749, 748, 750, 753, 756, 756, 756, 756), (0, 33, 52, 58, 63, 73, 77, 76, 83, 95, 97, 93, 90, 91, 94, 98, 100, 100, 100, 100, 100, 100, 95, 87, 80, 76, 75, 76, 77, 76, 74, 74, 75, 77, 81, 85, 87, 86, 86, 87, 88, 87, 85, 87, 91, 96, 98, 96, 94, 94, 96, 99, 100, 98, 94, 92, 93, 88, 63, 60, 100, 100, 94, 73, 70, 68, 67, 66, 63, 64, 69, 74, 75, 73, 68, 59, 45, 31, 21, 0), ((0.069, -2.86), (0.052, 0.66), (0.002, -1.13), (0.001, 1.63))),
    "HAM International Concorde II": ((1691, 1691, 1692, 1692, 1690, 1692, 1691, 1691, 1692, 1692, 1692, 1692, 1691, 1691, 1691, 1693, 1691, 1692, 1691, 1691, 1691, 1691, 1691, 1692, 1691, 1691, 1691, 1691, 1691, 1691, 1691, 1691, 1691), (0, 100, 100, 100, 100, 98, 96, 95, 96, 95, 92, 90, 88, 89, 88, 88, 88, 89, 90, 89, 90, 90, 90, 90, 90, 90, 89, 90, 89, 89, 89, 0, 0), ((0.015, -1.56), (0.0, 1.01), (0.0, -1.77), (0.0, -1.33))),
    "HAM International Multimode II": ((1594, 1594, 1596, 1596, 1594, 1596, 1595, 1594, 1594, 1594, 1595, 1595, 1595, 1594, 1594, 1595, 1595, 1594, 1594, 1594, 1595, 1594, 1595, 1595, 1595, 1595, 1595, 1594, 1596, 1595, 1592, 1575, 1575, 1575), (0, 98, 100, 100, 99, 99, 97, 95, 98, 97, 97, 98, 97, 99, 100, 98, 98, 96, 98, 97, 97, 97, 97, 98, 98, 97, 97, 97, 98, 97, 97, 87, 0, 0), ((0.013, 2.63), (0.001, 1.71), (0.0, -1.18), (0.0, -2.36))),
    "Lafayette AFS-805 MKII": ((2410, 2410, 2404, 2397, 2398, 2393, 2397, 2401, 2402, 2402, 2402, 2399, 2400, 2401, 2401, 2400, 2400, 2402, 2399, 2400, 2403, 2400, 2402, 2402, 2401, 2402, 2402, 2403, 2404, 2404, 2409, 2414, 2602, 2739, 2739, 2739), (0, 100, 100, 92, 86, 82, 82, 90, 93, 94, 87, 87, 91, 92, 93, 93, 95, 96, 94, 97, 100, 97, 95, 95, 96, 98, 97, 96, 95, 95, 94, 96, 82, 36, 17, 0), ((0.042, 2.61), (0.002, 1.92), (0.0, 0.72), (0.0, -1.88))),
    "Lafayette AFS-805B": ((1225, 1225, 1224, 1223, 1225, 1224, 1224, 1223, 1223, 1223, 1224, 1223, 1224, 1224, 1224, 1223, 1224, 1224, 1223, 1224, 1223, 1224, 1224, 1224, 1224, 1224, 1225, 1224, 1226, 1227, 1244, 1244, 1244), (0, 99, 100, 100, 98, 97, 96, 93, 91, 92, 92, 92, 94, 95, 93, 93, 93, 93, 93, 93, 92, 92, 94, 94, 93, 93, 94, 94, 94, 94, 86, 18, 0), ((0.044, 3.13), (0.003, -1.44), (0.001, -2.7), (0.0, -2.14))),
    "Major M688": ((1700, 1700, 1705, 1710, 1716, 1719, 1723, 1727, 1735, 1744, 1746, 1750, 1760, 1758, 1766, 1774, 1778, 1778, 1786, 1796, 1797, 1808, 1810, 1815, 1814, 1822, 1822, 1837, 1833, 1834, 1829, 1829, 1829), (0, 99, 100, 100, 99, 100, 100, 97, 89, 77, 78, 78, 73, 79, 76, 69, 74, 78, 74, 65, 64, 58, 60, 63, 67, 65, 61, 51, 55, 56, 54, 18, 0), ((0.026, -1.33), (0.001, 1.68), (0.0, 1.69), (0.0, -2.88))),
    "Midland 7001": ((2414, 2414, 2414, 2414, 2413, 2413, 2412, 2411, 2409, 2412, 2414, 2409, 2415, 2412, 2413, 2413, 2413, 2415, 2415, 2414, 2413, 2415, 2415, 2416, 2415, 2415, 2417, 2416, 2418, 2418, 2418, 2419, 2419, 2419, 2420, 2421, 2421, 2422, 2422, 2423, 2426, 2426, 2428, 2432, 2434, 2443, 2457, 2667, 2764, 2764, 2764), (0, 82, 82, 82, 83, 85, 80, 78, 70, 69, 72, 72, 73, 71, 73, 75, 75, 77, 74, 73, 76, 79, 79, 82, 82, 83, 84, 85, 87, 87, 88, 87, 90, 93, 94, 94, 94, 95, 96, 100, 100, 100, 100, 100, 100, 98, 90, 66, 31, 15, 0), ((0.05, 1.63), (0.002, 2.03), (0.001, 0.58), (0.0, -0.67))),
    "Midland ALAN 8001": ((2103, 2103, 2103, 2103, 2103, 2103, 2103, 2103, 2103, 2103, 2106, 2108, 2111, 2107, 2106, 2108, 2108, 2109, 2107, 2108, 2107, 2109, 2107, 2109, 2109, 2107, 2108, 2108, 2108, 2109, 2107, 2107, 2108, 2108, 2108, 2107, 2109, 2107, 2107, 2108, 2108, 2108, 2108, 2107, 2108, 2108, 2107, 2113, 2113, 2113, 2113, 2113), (0, 55, 44, 73, 73, 73, 73, 60, 69, 73, 83, 92, 93, 97, 94, 94, 92, 95, 100, 97, 97, 97, 95, 94, 97, 99, 97, 96, 95, 95, 97, 96, 97, 98, 98, 99, 98, 100, 100, 100, 98, 99, 99, 94, 96, 97, 97, 97, 91, 38, 18, 0), ((0.058, -1.71), (0.002, -1.19), (0.0, -0.24), (0.001, -1.97))),
    "Midland ALAN 87": ((2108, 2108, 2110, 2111, 2111, 2108, 2109, 2108, 2109, 2110, 2108, 2111, 2110, 2108, 2107, 2110, 2109, 2109, 2108, 2108, 2109, 2109, 2109, 2109, 2109, 2109, 2108, 2108, 2109, 2109, 2109, 2109, 2109, 2108, 2109, 2109, 2109, 2108, 2109, 2113, 2113, 2113, 2113, 2113, 2113), (0, 97, 98, 99, 100, 98, 94, 96, 100, 99, 94, 91, 96, 95, 96, 94, 93, 91, 93, 94, 94, 92, 90, 90, 89, 91, 90, 90, 91, 91, 88, 86, 85, 87, 91, 87, 88, 89, 90, 88, 73, 43, 30, 21, 0), ((0.07, -2.2), (0.002, -2.5), (0.003, -0.11), (0.002, 2.04))),
    "Petrusse Pacific 2002 RE": ((2398, 2398, 2398, 2398, 2399, 2395, 2396, 2401, 2405, 2403, 2402, 2402, 2400, 2399, 2399, 2401, 2401, 2402, 2400, 2399, 2402, 2402, 2401, 2401, 2402, 2403, 2402, 2403, 2404, 2405, 2409, 2418, 2641, 2745, 2745, 2745), (0, 90, 90, 90, 88, 89, 85, 98, 100, 98, 94, 93, 94, 95, 94, 93, 95, 95, 94, 95, 98, 99, 98, 98, 95, 93, 92, 92, 93, 93, 90, 89, 79, 34, 16, 0), ((0.042, 2.93), (0.003, 2.32), (0.0, 0.67), (0.0, -0.52))),
    "President Grant DX": ((2126, 2126, 2125, 2125, 2128, 2124, 2126, 2126, 2125, 2125, 2123, 2124, 2123, 2123, 2124, 2125, 2124, 2124, 2126, 2124, 2124, 2125, 2123, 2125, 2125, 2124, 2125, 2126, 2124, 2124, 2124, 2124, 2127, 2123, 2125, 2123, 2126, 2125, 2124, 2125, 2124, 2125, 2125, 2125, 2124, 2123, 2123, 2123, 2123, 2123, 2123, 2123), (0, 100, 100, 100, 100, 98, 100, 100, 98, 96, 96, 90, 87, 88, 87, 92, 94, 94, 95, 94, 97, 96, 98, 97, 96, 96, 99, 97, 98, 100, 96, 94, 95, 96, 96, 95, 95, 97, 98, 96, 97, 98, 95, 94, 98, 97, 83, 60, 45, 27, 24, 0), ((0.056, -2.94), (0.001, -2.77), (0.001, -1.77), (0.001, 0.27))),
    "President Jackson MK1": ((2486, 2486, 2486, 2484, 2484, 2485, 2483, 2485, 2485, 2485, 2485, 2484, 2484, 2487, 2485, 2484, 2483, 2486, 2484, 2485, 2486, 2485, 2485, 2485, 2486, 2485, 2485, 2485, 2485), (0, 99, 99, 99, 99, 100, 100, 100, 99, 96, 97, 94, 93, 95, 97, 96, 96, 96, 97, 95, 97, 94, 95, 94, 96, 96, 89, 0, 0), ((0.014, 1.71), (0.002, 1.82), (0.0, 2.13), (0.0, -0.95))),
    "President Lincoln": ((2450, 2450, 2450, 2448, 2447, 2445, 2447, 2445, 2447, 2444, 2445, 2444, 2446, 2444, 2446, 2445, 2445, 2446, 2445, 2445, 2443, 2446, 2445, 2445, 2445, 2445, 2445), (0, 94, 100, 99, 99, 98, 100, 97, 97, 96, 97, 98, 97, 96, 95, 97, 96, 97, 98, 98, 98, 100, 98, 81, 49, 19, 0), ((0.004, 2.25), (0.003, 1.35), (0.0, -3.06), (0.0, 1.64))),
    "Sommerkamp TS-2000DX": ((1991, 1991, 1991, 1991, 1990, 1990, 1990, 1990, 1990, 1990, 1990, 1990, 1990, 1990, 1986, 1988, 1986, 1986, 1986, 1988, 1986, 1987, 1986, 1988, 1987, 1988, 1986, 1987, 1986, 1986, 1987, 1987, 1987, 1987, 1986, 1987, 1987, 1987, 1986, 1986, 1991, 1991, 1991, 1991), (0, 94, 94, 94, 59, 13, 12, 7, 5, 27, 49, 71, 93, 93, 95, 96, 95, 96, 92, 94, 95, 99, 100, 99, 98, 98, 98, 96, 97, 95, 95, 95, 96, 95, 96, 98, 97, 98, 96, 96, 96, 72, 15, 0), ((0.103, -0.58), (0.0, 1.4), (0.0, 0.96), (0.0, -3.02))),
    "Sommerkamp TS-790 DX": ((2070, 2070, 2072, 2072, 2070, 2070, 2051, 2084, 2074, 2069, 2068, 2072, 2072, 2071, 2071, 2070, 2072, 2071, 2072, 2072, 2071, 2074, 2070, 2071, 2071, 2072, 2070, 2072, 2071, 2071, 2072, 2072, 2071, 2070, 2072, 2071, 2072, 2075, 2075, 2075), (0, 82, 88, 95, 89, 79, 36, 30, 85, 100, 94, 95, 95, 93, 95, 95, 100, 100, 100, 100, 98, 96, 95, 96, 97, 94, 95, 97, 94, 97, 99, 97, 94, 94, 96, 94, 94, 95, 0, 0), ((0.189, -0.94), (0.002, 2.04), (0.001, 0.92), (0.0, -2.99))),
    "Super Galaxy": ((2070, 2070, 2072, 2071, 2069, 2063, 2081, 2074, 2068, 2068, 2073, 2073, 2072, 2069, 2070, 2071, 2072, 2071, 2071, 2071, 2073, 2072, 2070, 2069, 2073, 2071, 2070, 2072, 2071, 2071, 2072, 2071, 2071, 2072, 2070, 2071, 2070, 2070, 2073, 2072, 2071, 2070, 2070, 2070, 2070), (0, 91, 98, 90, 83, 42, 39, 91, 100, 98, 96, 99, 94, 97, 100, 100, 100, 99, 98, 97, 93, 93, 98, 96, 95, 94, 98, 99, 96, 99, 95, 94, 98, 98, 96, 95, 96, 96, 94, 95, 99, 96, 96, 0, 0), ((0.169, -0.83), (0.002, 2.01), (0.0, 0.96), (0.0, -0.06))),
    "Super Star 360FM": ((2095, 2095, 2099, 2095, 2096, 2096, 2095, 2094, 2096, 2095, 2097, 2093, 2094, 2096, 2096, 2095, 2095, 2095, 2095, 2095, 2094, 2096, 2095, 2094, 2095, 2096, 2095, 2096, 2095, 2095, 2097, 2094, 2095, 2095, 2095, 2095, 2095, 2096, 2095, 2095, 2095, 2094, 2097, 2095, 2094, 2096, 2096, 2094, 2095, 2096, 2096, 2096, 2096), (0, 91, 99, 99, 99, 94, 100, 98, 100, 100, 99, 100, 100, 97, 97, 93, 91, 96, 98, 99, 98, 96, 96, 95, 97, 95, 95, 94, 95, 94, 96, 93, 96, 95, 93, 94, 95, 93, 95, 98, 96, 99, 97, 96, 94, 97, 97, 98, 95, 94, 94, 0, 0), ((0.206, -1.99), (0.001, -0.29), (0.001, -0.4), (0.0, 1.01))),
    "Super Star 3900 MK1": ((2108, 2108, 2108, 2108, 2108, 2108, 2108, 2108, 2108, 2108, 2108, 2108, 2108, 2108, 2108, 2107, 2108, 2108, 2107, 2107, 2108, 2107, 2108, 2110, 2108, 2108, 2107, 2107, 2109, 2108, 2107, 2108, 2108, 2108, 2107, 2107, 2109, 2107, 2107, 2107, 2108, 2110, 2106, 2109, 2107, 2108, 2108, 2107, 2111, 2111, 2112, 2112, 2112, 2112, 2112, 2113, 2113, 2113), (0, 34, 23, 42, 73, 85, 85, 85, 54, 69, 77, 78, 85, 92, 100, 93, 93, 89, 91, 94, 98, 98, 99, 95, 94, 95, 100, 96, 94, 97, 99, 98, 97, 95, 96, 97, 94, 95, 99, 98, 95, 98, 100, 99, 100, 100, 95, 99, 99, 83, 45, 20, 12, 18, 22, 25, 20, 0), ((0.054, -1.75), (0.002, -0.65), (0.001, -0.14), (0.001, -0.72))),
    "Swiss Wipe 2000": ((2634, 2634, 2634, 2634, 2634, 2634, 2634, 2634, 2634, 2635, 2644, 2648, 2650, 2656, 2663, 2667, 2673, 2676, 2678, 2688, 2690, 2691, 2691, 2692, 2690, 2694, 2688, 2683, 2673, 2654, 2615, 2543, 2523, 2527, 2530, 2539, 2540, 2546, 2547, 2552, 2554, 2559, 2566, 2567, 2570, 2573, 2578, 2586, 2586, 2589, 2595, 2603, 2607, 2610, 2620, 2620, 2620), (0, 87, 81, 74, 75, 84, 91, 91, 91, 96, 88, 91, 94, 89, 82, 77, 71, 67, 61, 50, 47, 46, 46, 45, 43, 41, 48, 58, 74, 89, 98, 97, 92, 82, 73, 78, 79, 84, 86, 94, 94, 94, 92, 97, 100, 100, 100, 98, 94, 93, 86, 75, 70, 68, 46, 16, 0), ((0.001, 0.13), (0.002, 1.01), (0.0, -1.99), (0.0, -0.17))),
    "Westland 707": ((2476, 2476, 2473, 2468, 2462, 2456, 2455, 2453, 2456, 2454, 2454, 2453, 2452, 2453, 2451, 2452, 2452, 2450, 2451, 2449, 2449, 2449, 2448, 2449, 2448, 2447, 2448, 2446, 2446, 2444, 2444, 2444, 2442, 2441, 2441, 2441, 2601, 2751, 2751, 2751), (0, 74, 85, 92, 91, 90, 88, 86, 94, 96, 97, 97, 98, 100, 99, 100, 100, 98, 99, 100, 97, 97, 100, 100, 99, 97, 100, 98, 97, 94, 91, 91, 86, 81, 79, 78, 67, 26, 18, 0), ((0.019, 1.54), (0.003, 1.29), (0.0, -2.09), (0.0, 3.01))),
}
ROGER_NAMES = tuple(ROGER_BEEPS)


def _roger(rate, name, semitones, stretch):
    hz, level, harmonics = ROGER_BEEPS[name]
    step = ROGER_FRAME_S * stretch
    pos = np.arange(int((len(hz) - 1) * step * rate)) / rate / step
    frames = np.arange(len(hz))
    f = np.interp(pos, frames, hz) * 2 ** (semitones / 12)
    ph = 2 * math.pi * np.concatenate([[0.0], np.cumsum(f)[:-1]]) / rate
    y = np.cos(ph)
    for k, (a, p) in enumerate(harmonics, 2):
        y += np.where(k * f < rate / 2, a * np.cos(k * ph + p), 0)
    y *= np.interp(pos, frames, level) / 100
    return y / np.abs(y).max()


def custom_sound_path(name: str) -> str:
    """The input-folder file a Radio Events custom sound names: refused outside the input folder or when absent (combo values are untrusted)."""
    base = os.path.realpath(folder_paths.get_input_directory())
    path = os.path.realpath(folder_paths.get_annotated_filepath(name))
    if os.path.commonpath([base, path]) != base or not os.path.isfile(path):
        raise ValueError(f"Radio Events: the custom sound {name!r} is not a file of the ComfyUI input folder.")
    return path


def _custom(name, rate):
    w, r = load(custom_sound_path(name))
    w = w.mean(0)
    if r != rate:
        w = torchaudio.functional.resample(w, r, rate)
    return w.double().numpy()


def radio_sounds(rate, p):
    """(start sounds [(offset s from the onset, samples)], end sounds [(offset s after the end, samples)], the end sounds' length s). A start
    sound never begins more than RADIO_LOOKAHEAD_S before the onset."""
    seed, beep = int(p["seed"]), p["beep_hz"]
    start, end, t = [], [], 0.0
    if p["start_ptt"] >= 0.5:
        start.append((-0.12, _click(rate, seed, 2200, 1.5, 21)))
    if p["start_squelch"] >= 0.5:
        start.append((-0.09, 0.5 * _squelch(rate, seed, 80, 22)))
    if p["start_beep"] >= 0.5:
        b = 0.5 * _burst(rate, [(beep * 2.5, 250)])
        start.append((-len(b) / rate - 0.02, b))
    if p.get("custom_start"):
        c = _custom(p["custom_start"], rate)
        start.append((-len(c) / rate, c))
    if p["end_roger"] >= 0.5:
        r, ms = 2 ** (p["roger_semitones"] / 12), 70 * p["roger_stretch"]
        model = round(p["end_roger"]) - 2
        b = _roger(rate, ROGER_NAMES[model], p["roger_semitones"], p["roger_stretch"]) if model >= 0 else _burst(rate, [(beep * r, ms), (beep * 1.6 * r, ms)])
        b = db(p["roger_db"]) * 0.5 * b
        end.append((t, b))
        t += len(b) / rate
    if p["end_ptt"] >= 0.5:
        end.append((t + 0.01, 0.6 * _click(rate, seed, 1700, 1.2, 23)))
        t += 0.022
    if p["end_squelch"] >= 0.5:
        s = 0.55 * _squelch(rate, seed, 230, 24, 3, 70)
        end.append((t, s))
        t += len(s) / rate
    if p["end_courtesy"] >= 0.5:
        b = 0.35 * butter(_burst(rate, [(800, 100), (600, 100)]), rate, "highpass", 300, 2)
        end.append((t + 0.35, b))
        t += 0.35 + len(b) / rate
    if p.get("custom_end"):
        c = _custom(p["custom_end"], rate)
        end.append((t, c))
        t += len(c) / rate
    return [(max(o, -RADIO_LOOKAHEAD_S), s) for o, s in start], end, t


def transmissions(x, rate, p):
    """[(onset, end)] sample indices. Sample Boundaries (trigger 0): segments separated by digital silence (at or below Silence) lasting more
    than Min Gap -- what regions leave outside them; a natural pause (room tone) never ends a transmission. Speech Detection (1): the 10 ms
    level above Threshold, ended Hold after the last loud sample (segments of 50 ms or less ignored)."""
    boundaries = p["trigger"] < 0.5
    if boundaries:
        loud = np.abs(x).max(0) > db(p["silence_db"])
        gap = int(p["min_gap_ms"] / 1000 * rate)
    else:
        loud = envelope_db(x, rate, 10) > p["threshold_db"]
        gap = int(p["hold_ms"] / 1000 * rate)
    idx = np.flatnonzero(loud)
    if not len(idx):
        return []
    breaks = np.flatnonzero(np.diff(idx) > gap)
    starts = np.concatenate([[idx[0]], idx[breaks + 1]])
    ends = np.concatenate([idx[breaks], [idx[-1]]]) + 1
    if not boundaries:
        keep = (ends - starts) > int(0.05 * rate)
        starts, ends = starts[keep], ends[keep] + gap
    return list(zip(starts.tolist(), ends.tolist()))


def ring_end(x, rate, off, gap, silence_db):
    """Sample Boundaries: where a transmission's sound ends in what Radio Events receives -- `off` (the end found on the chain's input), or
    later while an effect before it rings on (a filter, a pitch shift): the first 10 ms within Min Gap's first half that stay at or below
    Silence and the peak of its second half (a noise an effect before adds)."""
    w = np.abs(x[:, off:off + gap]).max(0, initial=0)
    h, run = gap // 2, int(0.01 * rate)
    loud = np.flatnonzero(w[:h + run] > max(db(silence_db), w[h:].max(initial=0)))
    before = np.concatenate([[-1], loud])
    quiet = np.flatnonzero(np.concatenate([loud, [h + run]]) - before - 1 >= run)
    return off + (int(before[quiet[0]]) + 1 if len(quiet) else h)


def radio_events(x, rate, p, at=0, key=None):
    """PTT clicks, squelch, beeps, a courtesy tone and custom sounds at each transmission's start and end, plus an optional carrier hiss
    during it. Level: the start and end sounds' loudness in dB (the PTT press peaks at it, the others below). `key`: what the transmissions are found on -- the FX chain's input, so that an effect before
    this one (a continuous noise) never hides a boundary; None: `x` itself."""
    start, end, _ = radio_sounds(rate, p)
    y = x.copy()
    n = x.shape[-1]
    lvl = db(p["level_db"])
    speech = p["trigger"] >= 0.5
    gap = int(p["min_gap_ms"] / 1000 * rate)
    prev_end = 0
    for on, off in transmissions(x if key is None else key, rate, p):
        for o, s in start:
            a = on if speech else max(prev_end, on + int(o * rate))
            seg = s[: max(0, n - a)]
            y[:, a:a + len(seg)] += lvl * seg
        last = off if speech else ring_end(x, rate, off, gap, p["silence_db"])
        for o, s in end:
            a = last + int(o * rate)
            if a < n:
                seg = s[: n - a]
                y[:, a:a + len(seg)] += lvl * seg
        if p["carrier_db"] > -90 and off > on:
            c = butter(np.stack([uniform(int(p["seed"]), 31 + 7 * ch, indices(min(off, n) - on, at + on)) for ch in range(x.shape[0])]), rate, "lowpass", 5000, 2)
            y[:, on:min(off, n)] += db(p["carrier_db"]) * 0.58 * c
        prev_end = off
    return y


# --- Space: procedural impulse responses (shoebox image sources + a 3-band exponential late tail), convolution -------------------------------

def _images(dim, src, near_r, far_r, n_max):
    out = []
    for k in range(-n_max, n_max + 1):
        pos = k * dim + (src if k % 2 == 0 else dim - src)
        far = math.ceil(k / 2) if k > 0 else math.floor(-k / 2)
        near = math.floor(k / 2) if k > 0 else math.ceil(-k / 2)
        a = (far_r ** far) * (near_r ** near)
        if a > 1e-4:
            out.append((pos, a, k))
    return out


def image_orders(dims, er_s):
    """Image orders per axis: enough for the early window, at most 60, their product at most IR_MAX_IMAGES (the largest cut first)."""
    n = [min(60, math.ceil(er_s * C_SOUND / d) + 1) for d in dims]
    while (2 * n[0] + 1) * (2 * n[1] + 1) * (2 * n[2] + 1) > IR_MAX_IMAGES:
        n[n.index(max(n))] -= 1
    return n


def ir_length(p, rate):
    return int(min(p["predelay_ms"] / 1000 + 1.3 * p["rt60"] * max(p["lf_ratio"], 1) + 0.05, IR_MAX_S) * rate)


def impulse_response(p, rate, channels):
    """The Space's impulse response, (channels, samples), unit energy per channel on average; one channel for a mono input. Made per call
    (a cathedral's takes a fraction of a second): nothing is kept between runs."""
    L, W, H = p["length_m"], p["width_m"], p["height_m"]
    rt = p["rt60"]
    length = ir_length(p, rate)
    er_s = p["er_ms"] / 1000
    src = (0.35 * L, 0.42 * W, min(1.6, 0.6 * H))
    lis = (0.62 * L, 0.55 * W, min(1.6, 0.6 * H))
    d0 = math.sqrt((src[0] - lis[0]) ** 2 + (src[1] - lis[1]) ** 2 + (src[2] - lis[2]) ** 2)
    ears = [0.0] if channels == 1 else [-0.085, 0.085]
    seed = int(p["seed"])
    nx, ny, nz = image_orders((L, W, H), er_s)
    X = _images(L, src[0], p["refl_x"], p["refl_x"], nx)
    Y = _images(W, src[1], p["refl_y"], p["refl_y"], ny)
    Z = _images(H, src[2], p["refl_floor"], p["refl_ceiling"], nz)
    er = np.zeros((channels, length))
    if X and Y and Z:
        px, ax, kx = map(np.array, zip(*X))
        py, ay, ky = map(np.array, zip(*Y))
        pz, az, kz = map(np.array, zip(*Z))
        A = ax[:, None, None] * ay[None, :, None] * az[None, None, :]
        direct = (kx[:, None, None] == 0) & (ky[None, :, None] == 0) & (kz[None, None, :] == 0)
        for c, e in enumerate(ears):
            D = np.sqrt((px[:, None, None] - lis[0]) ** 2 + (py[None, :, None] - (lis[1] + e)) ** 2 + (pz[None, None, :] - lis[2]) ** 2)
            ts = (D - d0) / C_SOUND
            ok = ~direct & (A > 1e-4) & (ts < er_s) & (ts > 0)
            pos = (ts[ok] * rate).ravel()
            amp = (A[ok] * d0 / D[ok]).ravel()
            k = np.floor(pos).astype(np.int64)
            f = pos - k
            good = k + 1 < length
            np.add.at(er[c], k[good], amp[good] * (1 - f[good]))
            np.add.at(er[c], k[good] + 1, amp[good] * f[good])
    er = onepole_lp(er, rate, 3000 + 9000 * p["hf_ratio"])
    t = np.arange(length) / rate
    t_mix = min(0.08, math.sqrt(L * W * H) / 1000 + 0.005)
    w = p["width"] if channels > 1 else 0.0
    shared = uniform(seed, 41, np.arange(length))
    late = np.zeros((channels, length))
    for c in range(channels):
        nz_c = math.sqrt(1 - w * w) * shared + w * uniform(seed, 43 + c, np.arange(length))
        lo = butter(nz_c, rate, "lowpass", 400, 4)
        mid = butter(butter(nz_c, rate, "highpass", 400, 4), rate, "lowpass", 3000, 4)
        hi = butter(nz_c, rate, "highpass", 3000, 4)
        late[c] = lo * np.exp(-6.9078 * t / (rt * p["lf_ratio"])) + mid * np.exp(-6.9078 * t / rt) + hi * np.exp(-6.9078 * t / (rt * p["hf_ratio"]))
    late *= np.minimum(1, t / t_mix) ** 2
    unit = lambda a: a / max(math.sqrt(float((a * a).sum()) / channels), 1e-12)
    h = unit(late) * db(p["late_db"])
    if er.any():
        h = unit(er) * db(p["er_db"]) + h
    fade = int(0.1 * length)
    if fade:
        h[:, -fade:] *= 0.5 + 0.5 * np.cos(np.linspace(0, math.pi, fade))
    h = unit(h)  # the ONE normalization: unit energy per channel on average (live: ConvolverNode with disableNormalization)
    pre = int(p["predelay_ms"] / 1000 * rate)
    return np.concatenate([np.zeros((channels, pre)), h], -1)[:, :length]


def _convolve(x, h):
    return np.stack([sps.fftconvolve(x[c], h[c])[: x.shape[-1]] for c in range(x.shape[0])])


def space(x, rate, p, at=0):
    """A room, hall or outdoor place: the input dry (Dry) plus its convolution with the impulse response, high-passed at Low Cut (Wet)."""
    wet = butter(_convolve(x, impulse_response(p, rate, x.shape[0])), rate, "highpass", p["lowcut_hz"], 2)
    return x * db(p["dry_db"]) + wet * db(p["wet_db"])


def reverse_reverb(x, rate, p, at=0):
    """The swell BEFORE each sound: the input convolved with the time-reversed first Swell seconds of the impulse response (anti-causal:
    live, it is late by Swell)."""
    h = impulse_response(p, rate, x.shape[0])[:, : max(1, int(p["swell_s"] * rate))]
    Lh = h.shape[-1]
    wet = np.stack([sps.fftconvolve(x[c], h[c][::-1])[Lh - 1:Lh - 1 + x.shape[-1]] for c in range(x.shape[0])])
    wet = butter(wet, rate, "highpass", p["lowcut_hz"], 2)
    return x * db(p["dry_db"]) + wet * db(p["wet_db"])


# --- Echo, Modulation, Pitch Shift --------------------------------------------------------------------------------------------------------

def echo(x, rate, p, at=0):
    """A feedback delay: y[n] = in[n - D] + Feedback x LP(y)[n - D] (Damping: a one-pole low-pass in the loop); Ping-Pong (stereo): the
    mono sum enters the left, each repeat crosses."""
    D = max(1, int(p["time_ms"] / 1000 * rate))
    fb = p["feedback"]
    a = math.exp(-2 * math.pi * min(p["damp_hz"], 0.45 * rate) / rate)
    n, C = x.shape[-1], x.shape[0]
    ping = p["pingpong"] >= 0.5 and C == 2
    src = np.stack([x.mean(0), np.zeros(n)]) if ping else x
    y = np.zeros((C, n))
    zi = np.zeros((C, 1))
    prev = np.zeros((C, D))
    for s in range(0, n, D):
        e = min(n, s + D)
        inp = np.zeros((C, D))
        if s >= D:
            inp[:, : e - s] = src[:, s - D:e - D]
        z, zi = sps.lfilter([1 - a], [1.0, -a], prev, axis=-1, zi=zi)
        cur = inp + fb * (z[::-1] if ping else z)
        y[:, s:e] = cur[:, : e - s]
        prev = cur
    return x * db(p["dry_db"]) + y * db(p["wet_db"])


def modulation(x, rate, p, at=0):
    """Chorus, Flanger, Vibrato, Tremolo, Ring and Wow / Flutter; the LFOs follow the absolute index."""
    kind, n, C = MOD_KINDS[int(p["kind"])], x.shape[-1], x.shape[0]
    t = indices(n, at) / rate
    r, depth, mix = p["rate_hz"], p["depth_ms"], p["mix"]
    if kind == "tremolo":
        return x * (1 - p["depth"] * (0.5 + 0.5 * np.sin(2 * math.pi * r * t)))
    if kind == "ring":
        return x * (1 - mix) + x * np.sin(2 * math.pi * p["ring_hz"] * t) * mix
    out = np.zeros_like(x)
    for c in range(C):
        side = c * math.pi / 2
        xc = x[c:c + 1]
        if kind == "chorus":
            V = max(1, int(p["voices"]))
            wet = sum(read_delayed(xc, (p["base_ms"] + depth * (0.5 + 0.5 * np.sin(2 * math.pi * r * t + 2 * math.pi * v / V + side))) / 1000 * rate)[0] for v in range(V)) / V
            out[c] = x[c] * (1 - mix) + wet * mix
        elif kind == "flanger":
            out[c] = x[c] * (1 - mix) + read_delayed(xc, (p["base_ms"] + depth * (0.5 + 0.5 * np.sin(2 * math.pi * r * t + side))) / 1000 * rate)[0] * mix
        elif kind == "vibrato":
            out[c] = read_delayed(xc, (0.5 + depth * (0.5 + 0.5 * np.sin(2 * math.pi * r * t))) / 1000 * rate)[0]
        else:  # wow / flutter: 0.55 Hz wow plus a 6.5 Hz flutter of 15 % of its depth
            out[c] = read_delayed(xc, (2 + depth + depth * np.sin(2 * math.pi * 0.55 * t) + 0.15 * depth * np.sin(2 * math.pi * 6.5 * t)) / 1000 * rate)[0]
    return out


def pitch_shift(x, rate, p, at=0):
    """The pitch moved by Semitones + Cents, duration kept (the Voice Changer's WSOLA + resampling: the formants move with it), blended
    with the dry sound by Mix."""
    from .voice_changer_sections import apply_pitch  # imported here: voice_changer_sections imports fx_chain, which imports this module

    semis = p["semitones"] + p["cents"] / 100
    if semis == 0:
        return x
    shifted = apply_pitch({"waveform": torch.from_numpy(x)[None], "sample_rate": rate}, semis)["waveform"][0].numpy()
    return x * (1 - p["mix"]) + shifted * p["mix"]


# --- Perspective -----------------------------------------------------------------------------------------------------------------------

def perspective(x, rate, p, at=0):
    """Where the sound is: occlusion (Low-Pass, Loss, a panel resonance), Proximity (a 120 Hz shelf), distance (the level x (Ref / d) ^
    Level Follow, air absorption beyond Ref), motion (Approach, Move Away, Pass-By, with Doppler as a causal delay), Ear (stereo only: the
    other ear shadowed, 0.65 ms late)."""
    n, C = x.shape[-1], x.shape[0]
    ref, lf = p["ref_m"], p["level_follow"]
    y = butter(x, rate, "lowpass", p["occl_lp_hz"], p["occl_order"]) if p["occl_lp_hz"] > 0 else x
    y = eq(y, rate, "peak", p["occl_res_hz"], p["occl_res_db"], p["occl_res_q"]) * db(-p["occl_loss_db"])
    y = eq(y, rate, "lowshelf", 120, p["proximity_db"])
    motion = int(p["motion"])
    if not motion:
        d = p["distance_m"]
        if p["air"] >= 0.5:
            y = eq(y, rate, "highshelf", 5000, max(-24, -0.08 * max(0, d - ref)))
        y = y * (ref / max(d, 0.05)) ** lf
    else:
        t = indices(n, at) / rate
        a, b, s0, dur = p["from_m"], p["to_m"], p["start_s"], p["dur_s"]
        xpos = None
        if motion == 3:  # pass-by: To at mid-course, From at both ends
            v = 2 * math.sqrt(max(a * a - b * b, 0)) / dur
            xpos = v * (t - (s0 + dur / 2))
            d = np.sqrt(b * b + xpos * xpos)
        else:
            u = np.clip((t - s0) / dur, 0, 1)
            u = u * u * (3 - 2 * u)
            if motion == 2:
                a, b = b, a
            d = a + (b - a) * u
        if p["air"] >= 0.5:
            w = np.clip(0.08 * np.maximum(0, d - ref) / 24, 0, 1)
            y = y * (1 - w) + eq(y, rate, "highshelf", 5000, -24) * w
        if p["doppler"] > 0:
            y = read_delayed(y, p["doppler"] * (d - min(a, b)) / C_SOUND * rate)
        y = y * (ref / np.maximum(d, 0.05)) ** lf
        if C == 2 and xpos is not None:
            th = (np.clip(xpos / max(b * 3, 1), -1, 1) + 1) * math.pi / 4
            y = y * np.stack([np.cos(th), np.sin(th)]) * math.sqrt(2)
    ear = int(p["ear"])
    if ear and C == 2:
        far = 1 if ear == 1 else 0
        y = y.copy()
        shadowed = 0.35 * y[far:far + 1] + 0.65 * onepole_lp(y[far:far + 1], rate, 1400)
        y[far] = read_delayed(shadowed, np.full(n, 0.00065 * rate))[0] * db(-7)
    return y


# --- registry -----------------------------------------------------------------------------------------------------------------------------
# effect id -> (its parameters: {key: (low, high)}, its processing). Choices and switches are numbers within their range.
_ROOM = {"length_m": (0.3, 500.0), "width_m": (0.3, 500.0), "height_m": (0.3, 300.0), "refl_x": (0.0, 0.99), "refl_y": (0.0, 0.99), "refl_floor": (0.0, 0.99),
         "refl_ceiling": (0.0, 0.99), "rt60": (0.05, 12.0), "hf_ratio": (0.1, 1.5), "lf_ratio": (0.5, 2.0), "predelay_ms": (0.0, 200.0), "er_ms": (10.0, 2000.0),
         "er_db": (-24.0, 12.0), "late_db": (-40.0, 12.0), "width": (0.0, 1.0), "seed": (0.0, 9999.0)}
RANGES = {
    "tone": ({"low_cut_hz": (0.0, 1000.0), "warmth_db": (-12.0, 12.0), "mud_db": (-12.0, 12.0), "presence_db": (-12.0, 12.0), "air_db": (-12.0, 12.0), "output_db": (-24.0, 24.0)}, tone),
    "device": ({"mono": (0.0, 1.0), "low_cut_hz": (0.0, 2000.0), "high_cut_hz": (0.0, 20000.0), "order": (2.0, 4.0), "res_hz": (0.0, 8000.0), "res_db": (-12.0, 18.0),
                "res2_hz": (0.0, 8000.0), "res2_db": (-12.0, 18.0), "res_q": (0.3, 10.0), "squash": (0.0, 1.0), "drive_db": (0.0, 24.0), "clip_db": (-40.0, 0.0),
                "rate_hz": (0.0, 48000.0), "bits": (0.0, 16.0), "mulaw": (0.0, 1.0), "output_db": (-24.0, 24.0)}, device),
    "noise": ({"kind": (0.0, 7.0), "level_db": (-90.0, 0.0), "seed": (0.0, 9999.0), "color_hz": (500.0, 16000.0), "freq_hz": (20.0, 20000.0), "density": (0.1, 100.0),
               "follow": (0.0, 1.0), "threshold_db": (-80.0, 0.0), "decay_s": (0.0, 60.0)}, noise),
    "signal": ({"kind": (0.0, 5.0), "seed": (0.0, 9999.0), "rate": (0.05, 10.0), "length_ms": (5.0, 1000.0), "depth_db": (0.0, 90.0), "loss": (0.0, 0.5),
                "at_s": (0.0, 600.0), "level_db": (-60.0, 0.0)}, signal),
    "radio_events": ({"trigger": (0.0, 1.0), "silence_db": (-120.0, -40.0), "min_gap_ms": (50.0, 300.0), "threshold_db": (-80.0, 0.0), "hold_ms": (50.0, 2000.0),
                      "start_ptt": (0.0, 1.0), "start_squelch": (0.0, 1.0), "start_beep": (0.0, 1.0), "end_roger": (0.0, 1.0 + len(ROGER_BEEPS)), "end_ptt": (0.0, 1.0),
                      "end_squelch": (0.0, 1.0), "end_courtesy": (0.0, 1.0), "level_db": (-60.0, 0.0), "beep_hz": (300.0, 3000.0), "roger_db": (-24.0, 6.0),
                      "roger_semitones": (-12.0, 12.0), "roger_stretch": (0.25, 4.0), "carrier_db": (-90.0, -20.0),
                      "seed": (0.0, 9999.0), "extend": (0.0, 1.0)}, radio_events),
    "space": ({**_ROOM, "wet_db": (-60.0, 12.0), "dry_db": (-60.0, 12.0), "lowcut_hz": (0.0, 1000.0), "extend": (0.0, 1.0)}, space),
    "reverse_reverb": ({**_ROOM, "swell_s": (0.1, SWELL_MAX_S), "wet_db": (-60.0, 12.0), "dry_db": (-60.0, 12.0), "lowcut_hz": (0.0, 1000.0)}, reverse_reverb),
    "echo": ({"time_ms": (1.0, 2000.0), "feedback": (0.0, 0.95), "damp_hz": (500.0, 20000.0), "pingpong": (0.0, 1.0), "wet_db": (-60.0, 12.0), "dry_db": (-60.0, 12.0),
              "extend": (0.0, 1.0)}, echo),
    "modulation": ({"kind": (0.0, 5.0), "rate_hz": (0.05, 20.0), "depth_ms": (0.0, 20.0), "depth": (0.0, 1.0), "base_ms": (0.1, 50.0), "voices": (1.0, 4.0),
                    "mix": (0.0, 1.0), "ring_hz": (1.0, 2000.0)}, modulation),
    "pitch_shift": ({"semitones": (-12.0, 12.0), "cents": (-100.0, 100.0), "mix": (0.0, 1.0)}, pitch_shift),
    "perspective": ({"distance_m": (0.05, 500.0), "ref_m": (0.1, 10.0), "level_follow": (0.0, 1.0), "air": (0.0, 1.0), "proximity_db": (-12.0, 12.0),
                     "occl_lp_hz": (0.0, 20000.0), "occl_order": (2.0, 4.0), "occl_loss_db": (0.0, 60.0), "occl_res_hz": (0.0, 8000.0), "occl_res_db": (-12.0, 18.0),
                     "occl_res_q": (0.3, 10.0), "ear": (0.0, 2.0), "motion": (0.0, 3.0), "from_m": (0.5, 500.0), "to_m": (0.5, 500.0), "start_s": (0.0, 600.0),
                     "dur_s": (0.1, 600.0), "doppler": (0.0, 1.0)}, perspective),
}
STRING_PARAMS = {"radio_events": ("custom_start", "custom_end")}  # input-folder file names, "" for none
ADDED = {"radio_events": {"roger_db": 0.0, "roger_semitones": 0.0, "roger_stretch": 1.0}}  # parameters added later: what a chain saved before them gets


def tail_seconds(effect, p, rate):
    """How long an effect keeps sounding after its input ends (0: it ends with it)."""
    if effect == "space":
        return ir_length(p, rate) / rate
    if effect == "echo":
        T, fb = p["time_ms"] / 1000, p["feedback"]
        return T * (1 + (math.ceil(math.log(1e-3) / math.log(fb)) if fb > 0 else 0))
    if effect == "radio_events":  # Speech Detection ends a transmission Hold after its 10 ms level falls below Threshold: its end sounds start
        # that late (the level falls 4.34 dB per 10 ms: from full scale, -Threshold / 434.3 s)
        # that late; Sample Boundaries' up to half Min Gap later, while an effect before rings on (ring_end)
        return radio_sounds(rate, p)[2] + 0.05 + (p["hold_ms"] / 1000 - p["threshold_db"] / 434.3 if p["trigger"] >= 0.5 else p["min_gap_ms"] / 2000)
    if effect == "modulation":
        return (p["base_ms"] + 2 * p["depth_ms"] + 3) / 1000
    if effect == "perspective" and p["motion"] >= 1 and p["doppler"] > 0:
        return p["doppler"] * max(p["from_m"], p["to_m"]) / C_SOUND
    return 0.0


def process(effect: str, audio: dict, params: dict, key: dict | None = None, active=None) -> dict:
    """`effect` on every item of the AUDIO batch (offline: index 0 at its first sample). Same length, rate, channels and dtype. `key`
    (Radio Events): the FX chain's input, where its transmissions are found. `active` (Noise, Signal): noise's, one per sample."""
    fn = RANGES[effect][1]
    w = audio["waveform"]
    rate = audio["sample_rate"]
    out = torch.empty_like(w)
    for b in range(w.shape[0]):
        extra = {} if key is None else {"key": key["waveform"][b].to("cpu", torch.float64).numpy()}
        if active is not None:
            extra["active"] = active
        out[b] = torch.from_numpy(fn(w[b].to("cpu", torch.float64).numpy(), rate, params, 0, **extra))
    return {"waveform": out, "sample_rate": rate}
