"""Volume Envelope: a strip's gain over time (web/nexustools_envelope.js is its twin: the editor draws, and the live playback plays, this
very curve). An envelope is {"enabled", "position": "pre" | "post", "points": [point, ...], "preset": name | null}; a point is {"time"
(seconds), "level" (0..1, the fader position: LEVEL_TAPER), "smooth", "in": [dt <= 0, dlevel], "out": [dt >= 0, dlevel]}. The first point
is at 0, times strictly increase (MIN_GAP apart); a segment is a straight line when both its handles are [0, 0], else a cubic Bezier, read as
SUBDIVISIONS straight pieces. Level 0 is digital silence (gain 0): nothing infinite is stored. Before the first point / after the last one:
their levels. Neutral (every level at UNITY, every handle flat) or off: the very same AUDIO."""

import math

import numpy as np
import torch

MAX_DB = 12.0
MIN_GAP = 0.001
SUBDIVISIONS = 64
LEVEL_TAPER = ((-60.0, 0.06), (-30.0, 0.2), (-12.0, 0.42), (0.0, 0.7), (12.0, 1.0))  # [dB, level], bottom to top
UNITY = 0.7
_FLOOR_DB, _FLOOR = LEVEL_TAPER[0]
_FLOOR_GAIN = 10 ** (_FLOOR_DB / 20)
_TOLERANCE = 2e-6
_CHUNK = 1 << 22


def _finite(where, v):
    if isinstance(v, bool) or not isinstance(v, (int, float)) or not math.isfinite(v):
        raise ValueError(f"{where} must be a finite number")
    return float(v)


def _handle(where, raw):
    if not isinstance(raw, list) or len(raw) != 2:
        raise ValueError(f"{where} must be [dt, dlevel]")
    return [round(_finite(f"{where}[0]", raw[0]), 6) + 0.0, round(_finite(f"{where}[1]", raw[1]), 6) + 0.0]


def parse_envelope(raw, where: str = "envelope") -> dict:
    """The normalized envelope `raw` holds (times and levels at 1e-6), else a ValueError saying why. web parseEnvelope."""
    if not isinstance(raw, dict):
        raise ValueError(f"{where} must be an object")
    unknown = sorted(set(raw) - {"enabled", "position", "points", "preset"})
    if unknown:
        raise ValueError(f"{where} has unknown field(s) {', '.join(unknown)}")
    enabled = raw.get("enabled", True)
    if not isinstance(enabled, bool):
        raise ValueError(f"{where}.enabled must be true or false")
    position = raw.get("position", "post")
    if position not in ("pre", "post"):
        raise ValueError(f"{where}.position must be \"pre\" or \"post\"")
    preset = raw.get("preset")
    if preset is not None and (not isinstance(preset, str) or len(preset) > 200):
        raise ValueError(f"{where}.preset must be a name or null")
    pts = raw.get("points")
    if not isinstance(pts, list) or len(pts) < 2:
        raise ValueError(f"{where}.points must be a list of 2 points or more")
    points = []
    for i, p in enumerate(pts):
        at = f"{where}.points[{i}]"
        if not isinstance(p, dict):
            raise ValueError(f"{at} must be an object")
        extra = sorted(set(p) - {"time", "level", "smooth", "in", "out"})
        if extra:
            raise ValueError(f"{at} has unknown field(s) {', '.join(extra)}")
        smooth = p.get("smooth", False)
        if not isinstance(smooth, bool):
            raise ValueError(f"{at}.smooth must be true or false")
        point = {"time": round(_finite(f"{at}.time", p.get("time")), 6) + 0.0, "level": round(_finite(f"{at}.level", p.get("level")), 6) + 0.0, "smooth": smooth,
                 "in": _handle(f"{at}.in", p.get("in", [0, 0])), "out": _handle(f"{at}.out", p.get("out", [0, 0]))}
        if not smooth and any(point["in"] + point["out"]):
            raise ValueError(f"{at}: a corner point has no handles")
        points.append(point)
    if points[0]["time"] != 0:
        raise ValueError(f"{where}: the first point must be at 0 s")
    for i, p in enumerate(points):
        at = f"{where}.points[{i}]"
        if not 0 <= p["level"] <= 1:
            raise ValueError(f"{at}.level must be from 0 (silence) to 1 (+{MAX_DB:g} dB)")
        prev = points[i - 1] if i else None
        nxt = points[i + 1] if i + 1 < len(points) else None
        if prev and p["time"] - prev["time"] < MIN_GAP - 1e-9:
            raise ValueError(f"{at}: the points must be in time order, {MIN_GAP} s apart at least")
        if p["in"][0] > 0 or p["in"][0] < (prev["time"] - p["time"] if prev else 0) - _TOLERANCE:
            raise ValueError(f"{at}.in must go back in time, no further than the point before")
        if p["out"][0] < 0 or p["out"][0] > (nxt["time"] - p["time"] if nxt else 0) + _TOLERANCE:
            raise ValueError(f"{at}.out must go forward in time, no further than the point after")
        for h in (p["in"], p["out"]):
            if not -_TOLERANCE <= p["level"] + h[1] <= 1 + _TOLERANCE:
                raise ValueError(f"{at}: a handle leaves the scale (0 .. 1)")
    return {"enabled": enabled, "position": position, "points": points, "preset": preset}


def is_default(env: dict) -> bool:
    """The factory envelope -- on, Post-FX, two corner points at 0 dB --: a strip does not store it."""
    return env["enabled"] and env["position"] == "post" and len(env["points"]) == 2 and is_neutral(env) and not any(p["smooth"] for p in env["points"])


def is_neutral(env: dict) -> bool:
    return all(p["level"] == UNITY and p["in"][1] == 0 and p["out"][1] == 0 for p in env["points"])


def active(env, position: str):
    """`env` when it changes the sound at `position` (on, not neutral), else None."""
    return env if env and env["enabled"] and env["position"] == position and not is_neutral(env) else None


def polyline(env: dict) -> tuple[np.ndarray, np.ndarray]:
    """The curve as straight pieces: (times, levels), web polyline."""
    times, levels = [], []
    pts = env["points"]
    u = np.arange(SUBDIVISIONS, dtype=np.float64) / SUBDIVISIONS
    v = 1 - u
    w = (v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u)
    for p, q in zip(pts, pts[1:]):
        if p["out"] == [0, 0] and q["in"] == [0, 0]:
            times.append(np.array([p["time"]]))
            levels.append(np.array([p["level"]]))
            continue
        xs = (p["time"], p["time"] + p["out"][0], q["time"] + q["in"][0], q["time"])
        ys = (p["level"], p["level"] + p["out"][1], q["level"] + q["in"][1], q["level"])
        times.append(sum(k * x for k, x in zip(w, xs)))
        levels.append(sum(k * y for k, y in zip(w, ys)))
    times.append(np.array([pts[-1]["time"]]))
    levels.append(np.array([pts[-1]["level"]]))
    return np.concatenate(times), np.concatenate(levels)


def level_gain(level: np.ndarray) -> np.ndarray:
    """level -> linear gain: LEVEL_TAPER in dB, below its lowest point linear to 0 (silence). web levelGain."""
    db = np.interp(level, [l for _, l in LEVEL_TAPER], [d for d, _ in LEVEL_TAPER])
    return np.where(level >= _FLOOR, 10 ** (db / 20), _FLOOR_GAIN * np.maximum(level, 0) / _FLOOR)


def gains(env: dict, times: np.ndarray) -> np.ndarray:
    """The envelope's gain at each of `times` (seconds of the envelope)."""
    xs, ys = polyline(env)
    return level_gain(np.interp(times, xs, ys))


def apply_envelope(audio: dict, env, times=None) -> dict:
    """`audio` (any channels, the same gain on each) at its envelope; `times`: each sample's envelope time in seconds (a tensor or array at
    least as long as the audio, held at its last value past it; None: sample / rate). None, off or neutral: the very same AUDIO."""
    if env is None:
        return audio
    w = audio["waveform"]
    n = w.shape[-1]
    rate = audio["sample_rate"]
    out = torch.empty_like(w)
    for a in range(0, n, _CHUNK):
        b = min(n, a + _CHUNK)
        if times is None:
            t = np.arange(a, b, dtype=np.float64) / rate
        else:
            t = np.asarray(times[a:b], dtype=np.float64)
            if len(t) < b - a:  # past the times given (an effect's tail): the last one held
                t = np.concatenate([t, np.full(b - a - len(t), float(times[-1]) if len(times) else 0.0)])
        g = torch.from_numpy(gains(env, t)).to(dtype=w.dtype, device=w.device)
        out[..., a:b] = w[..., a:b] * g
    return {"waveform": out, "sample_rate": rate}


def chunked_gains(n: int, times_of) -> np.ndarray:
    """float32 gains of n samples, _CHUNK at a time: `times_of(a, b)` gives the gains of samples a..b (a long timeline never holds more than one
    chunk of intermediate arrays)."""
    out = np.empty(n, np.float32)
    for a in range(0, n, _CHUNK):
        out[a:min(n, a + _CHUNK)] = times_of(a, min(n, a + _CHUNK))
    return out


def apply_gains(audio: dict, g) -> dict:
    """`audio` (any channels) times the gain array `g` (one per sample, held at its last value past it: an effect's tail); None: the very same AUDIO."""
    if g is None:
        return audio
    w = audio["waveform"]
    n = w.shape[-1]
    if len(g) < n:
        g = np.concatenate([g, np.full(n - len(g), g[-1] if len(g) else 1.0, dtype=g.dtype)])
    return {"waveform": w * torch.from_numpy(g[:n]).to(dtype=w.dtype, device=w.device), "sample_rate": audio["sample_rate"]}


def piece_times(pieces, rate: int, scale: float = 1.0) -> np.ndarray:
    """The source time (seconds x `scale`) of each sample of the pieces [(start, end), ...] (samples) laid end to end."""
    if not pieces:
        return np.zeros(0)
    return np.concatenate([np.arange(a, b, dtype=np.float64) for a, b in pieces]) / rate * scale


if __name__ == "__main__":  # a quick self-check: python -I nodes/envelope.py
    env = parse_envelope({"points": [{"time": 0, "level": 0}, {"time": 1, "level": UNITY}]})
    g = gains(env, np.array([0.0, 0.5, 1.0, 2.0]))
    assert g[0] == 0 and abs(g[2] - 1) < 1e-12 and g[3] == g[2], g
    assert abs(level_gain(np.array([UNITY]))[0] - 1) < 1e-12 and level_gain(np.array([1.0]))[0] > 3.98
    print("ok")
