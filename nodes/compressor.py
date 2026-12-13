"""Compressor: a feed-forward compressor, linked (one gain for every channel). The offline twin of web/nexustools_compressor_processor.js
(the live AudioWorklet): same equations, same arithmetic order; the dev test suite's support/standard_fx_cases.json holds what both must give.

Per sample: level = 20 log10(max(peak, 1e-6)) dBFS, peak = the largest |sample| of the channels. Target gain reduction (dB, <= 0) from
Threshold T, Ratio R and Knee W, over = level - T, slope = 1/R - 1 (the usual soft knee, continuous: hard at W = 0):
    2 over <= -W        0
    2 over >=  W        slope * over
    between             slope * (over + W/2)^2 / (2 W)
Smoothed in dB, one pole per sample: towards more reduction with Attack, less with Release (a = exp(-1 / (ms/1000 * rate))). Gain =
10 ** ((smoothed + Makeup) / 20). No lookahead: zero latency. Ratio 1 with Makeup 0 is the very same AUDIO.
"""

import math

import numpy as np
import torch

RANGES = {"threshold_db": (-60.0, 0.0), "ratio": (1.0, 20.0), "attack_ms": (0.1, 200.0), "release_ms": (10.0, 2000.0), "knee_db": (0.0, 24.0),
          "makeup_db": (-12.0, 24.0)}
FLOOR = 1e-6  # -120 dBFS: the level of silence
CHUNK = 1 << 16  # samples per pass: memory stays flat whatever the length


def coefficient(ms: float, rate: int) -> float:
    return math.exp(-1 / (ms / 1000 * rate))


def target_db(level: np.ndarray, threshold: float, ratio: float, knee: float) -> np.ndarray:
    over = level - threshold
    slope = 1 / ratio - 1
    t = np.zeros_like(level)
    hard = 2 * over > knee
    t[hard] = slope * over[hard]
    if knee > 0:
        soft = ~hard & (2 * over > -knee)
        d = over[soft] + knee / 2
        t[soft] = slope * d * d / (2 * knee)
    return t


def process_compressor(audio: dict, params: dict) -> dict:
    """The Compressor on every item of the AUDIO batch (each from a fresh state). Same length, rate, channels and dtype."""
    if params["ratio"] == 1 and params["makeup_db"] == 0:
        return audio
    w = audio["waveform"]
    rate = audio["sample_rate"]
    att, rel = coefficient(params["attack_ms"], rate), coefficient(params["release_ms"], rate)
    out = torch.empty_like(w)
    for b in range(w.shape[0]):
        g = 0.0
        for s0 in range(0, w.shape[-1], CHUNK):
            x = w[b, :, s0:s0 + CHUNK].to("cpu", torch.float64).numpy()
            level = 20 * np.log10(np.maximum(np.abs(x).max(axis=0), FLOOR))
            smoothed = []
            for t in target_db(level, params["threshold_db"], params["ratio"], params["knee_db"]).tolist():
                g = t + (g - t) * (att if t < g else rel)
                smoothed.append(g)
            out[b, :, s0:s0 + CHUNK] = torch.from_numpy(x * 10 ** ((np.array(smoothed) + params["makeup_db"]) / 20))
    return {"waveform": out, "sample_rate": rate}
