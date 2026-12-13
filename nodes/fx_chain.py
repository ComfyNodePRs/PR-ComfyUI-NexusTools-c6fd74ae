"""NexusTools FX chain: an ordered list of effects as configuration only -- never audio --, made by FX Loader -
NexusTools and run by the node it is connected to (Mixer - NexusTools: each track_N_fx / master_fx). web/nexustools_fx_loader.js edits
the chain and plays the same effects live.

    {"schema_version": 1, "effects": [{"id": "test_gain", "enabled": true, "params": {"gain_db": 0.0}}, ...]}   (in processing order)

De-Plosive (nodes/de_plosive.py) reduces microphone pops; the standard effects each have their module (nodes/compressor.py, ...); the
cinematic effects (Tone, Device, Noise, Signal, Radio Events, Space, Reverse Reverb, Echo, Modulation, Pitch Shift, Perspective) are
nodes/cinematic_fx.py's. Gain (id test_gain, kept for saved chains and presets) is a plain gain.
"""

import json
import math

import numpy as np
import torch

from comfy_api.latest import io

from . import cinematic_fx, compressor, gate_expander, limiter, saturation, stereo_width
from .de_plosive import de_plosive_params, process_de_plosive

_NODE_NAME = "FX Loader - NexusTools"
SCHEMA_VERSION = 1
FxChain = io.Custom("NEXUSTOOLS_FX_CHAIN")
TEST_GAIN_RANGE_DB = (-24.0, 24.0)


def process_test_gain(audio: dict, params: dict) -> dict:
    """Gain: the audio times 10 ** (gain_db / 20); 0 dB is the very same AUDIO. Never clamped."""
    if params["gain_db"] == 0:
        return audio
    return {"waveform": audio["waveform"] * 10 ** (params["gain_db"] / 20), "sample_rate": audio["sample_rate"]}


def _test_gain_params(params) -> dict:
    gain = params.get("gain_db") if isinstance(params, dict) else None
    low, high = TEST_GAIN_RANGE_DB
    if isinstance(gain, bool) or not isinstance(gain, (int, float)) or not math.isfinite(gain) or not low <= gain <= high:
        raise ValueError(f"Gain needs gain_db from {low:g} to {high:g} dB, got {gain!r}")
    return {"gain_db": float(gain)}


def _ranged(label: str, ranges: dict):
    """The parameters check of an effect whose parameters are numbers within `ranges` ({key: (low, high)}): ValueError names the first bad one."""
    def check(params) -> dict:
        p = params if isinstance(params, dict) else {}
        out = {}
        for key, (low, high) in ranges.items():
            v = p.get(key)
            if isinstance(v, bool) or not isinstance(v, (int, float)) or not math.isfinite(v) or not low <= v <= high:
                raise ValueError(f"{label} needs {key} from {low:g} to {high:g}, got {v!r}")
            out[key] = float(v)
        return out
    return check


def _cinematic(effect: str, label: str):
    """A cinematic effect's (parameters check, processing): its numbers within cinematic_fx.RANGES, its file names (Radio Events) strings."""
    numbers = _ranged(label, cinematic_fx.RANGES[effect][0])
    names = cinematic_fx.STRING_PARAMS.get(effect, ())

    def check(params) -> dict:
        p = params if isinstance(params, dict) else {}
        out = numbers({k: v for k, v in p.items() if k not in names})
        for key in names:
            v = p.get(key, "")
            if not isinstance(v, str):
                raise ValueError(f"{label} needs {key} as a file name (\"\" for none), got {v!r}")
            out[key] = v
        return out

    return check, lambda audio, params, key=None, active=None: cinematic_fx.process(effect, audio, params, key, active)


# effect id -> (its parameters validated, its processing)
EFFECTS = {
    "de_plosive": (de_plosive_params, process_de_plosive),
    "compressor": (_ranged("Compressor", compressor.RANGES), compressor.process_compressor),
    "limiter": (_ranged("Limiter", limiter.RANGES), limiter.process_limiter),
    "gate_expander": (_ranged("Gate / Expander", gate_expander.RANGES), gate_expander.process_gate_expander),
    "stereo_width": (_ranged("Stereo Width", stereo_width.RANGES), stereo_width.process_stereo_width),
    "saturation": (_ranged("Saturation / Distortion", saturation.RANGES), saturation.process_saturation),
    "test_gain": (_test_gain_params, process_test_gain),
    **{effect: _cinematic(effect, label) for effect, label in (
        ("tone", "Tone"), ("device", "Device"), ("noise", "Noise"), ("signal", "Signal"), ("radio_events", "Radio Events"), ("space", "Space"),
        ("reverse_reverb", "Reverse Reverb"), ("echo", "Echo"), ("modulation", "Modulation"), ("pitch_shift", "Pitch Shift"), ("perspective", "Perspective"))},
}
TAIL_FLOOR = 10 ** (-96 / 20)  # Extend Duration keeps a tail until it falls below -96 dBFS
TAIL_FADE_S = 0.01


ENTRY_KEYS = {"id", "enabled", "params", "group", "profile"}  # group / profile: display metadata (web/nexustools_fx_chain.js ENTRY_KEYS), never run


def _metadata_ok(fx: dict) -> bool:
    g = fx.get("group", {"key": "", "name": "", "kind": "factory"})
    return (isinstance(g, dict) and set(g) == {"key", "name", "kind"} and isinstance(g["key"], str) and isinstance(g["name"], str)
            and g["kind"] in ("factory", "user") and isinstance(fx.get("profile", ""), str))


def chain_structure(raw, where: str = "FX chain") -> dict:
    """The chain `raw` holds, checked for its STRUCTURE only: {"schema_version": 1, "effects": [{"id": a name, "enabled": true | false,
    "params": an object}, ...]} -- whatever effects this NexusTools has. A Mixer preset keeps an effect it cannot run (another machine's
    plugin) this way, so it works again where that plugin is installed. ValueError says why it is not one."""
    if not isinstance(raw, dict) or set(raw) != {"schema_version", "effects"} or raw["schema_version"] != SCHEMA_VERSION or not isinstance(raw["effects"], list):
        raise ValueError(f"{where} must be {{\"schema_version\": {SCHEMA_VERSION}, \"effects\": [...]}}")
    effects = []
    for i, fx in enumerate(raw["effects"]):
        if not isinstance(fx, dict) or not {"id", "enabled", "params"} <= set(fx) <= ENTRY_KEYS or not _metadata_ok(fx) or not isinstance(fx["id"], str) or not fx["id"]                 or not isinstance(fx["enabled"], bool) or not isinstance(fx["params"], dict):
            raise ValueError(f"{where}.effects[{i}] must be {{\"id\": a name, \"enabled\": true | false, \"params\": {{...}}}}")
        fx = json.loads(json.dumps(fx))  # its own copy, JSON values only
        fx["params"] = {**cinematic_fx.ADDED.get(fx["id"], {}), **fx["params"]}  # a chain saved before an effect's newer parameters
        effects.append(fx)
    return {"schema_version": SCHEMA_VERSION, "effects": effects}


def parse_fx_chain(raw) -> dict:
    """The chain an FX Loader gives (a dict, or its JSON text): its structure, and every effect one this NexusTools has, with valid
    parameters. ValueError says why it is not one. Nothing is clamped or replaced."""
    if isinstance(raw, str):
        try:
            raw = json.loads(raw)
        except json.JSONDecodeError as e:
            raise ValueError(f"{_NODE_NAME}: invalid JSON: {e}.") from None
    try:
        chain = chain_structure(raw)
    except ValueError as e:
        raise ValueError(f"{_NODE_NAME}: {e}.") from None
    for i, fx in enumerate(chain["effects"]):
        if fx["id"] not in EFFECTS:
            raise ValueError(f"{_NODE_NAME}: effect {i + 1} ({fx['id']!r}) is not an effect this NexusTools has.")
        try:
            fx["params"] = EFFECTS[fx["id"]][0](fx["params"])
        except ValueError as e:
            raise ValueError(f"{_NODE_NAME}: effect {i + 1}: {e}.") from None
    return chain


def resolve_fx(preset, loader) -> tuple:
    """The chain a Mixer strip runs and why its preset's FX are not applied: (chain | None, problem | None). `preset`: the FX chain of the
    strip's preset (chain_structure; None or empty: the preset has no FX); `loader`: the chain of the FX Loader connected to the strip
    (parse_fx_chain), None without one. The Loader is what the workflow has; the preset what it should sound like:
      - no preset FX: the Loader's own chain;
      - else its ENABLED effects are required, all of them or none (a disabled one is kept, never required): each must be an effect this
        NexusTools has ("unavailable"), with parameters it takes ("invalid"); a Loader must be connected ("no_loader") holding at least as
        many instances of each ("missing": [[id, how many more]]) and in the preset's order -- other Loader effects may sit between
        ("order"). Then the strip runs the PRESET's chain (its order, Enabled and parameters; the Loader's other effects not at all); else
        the Loader's own chain. Nothing is ever written to the Loader. problem: {"kind", "ids"} (web/nexustools_fx_chain.js resolveFx)."""
    if not preset or not preset["effects"]:
        return loader, None
    required = [fx for fx in preset["effects"] if fx["enabled"]]
    ids = [fx["id"] for fx in required]
    unavailable = list(dict.fromkeys(i for i in ids if i not in EFFECTS))
    if unavailable:
        return loader, {"kind": "unavailable", "ids": unavailable}
    invalid = []
    for fx in required:
        try:
            EFFECTS[fx["id"]][0](fx["params"])
        except ValueError:
            invalid.append(fx["id"])
    if invalid:
        return loader, {"kind": "invalid", "ids": list(dict.fromkeys(invalid))}
    if not required:
        return preset, None
    if loader is None:
        return None, {"kind": "no_loader", "ids": ids}
    have = [fx["id"] for fx in loader["effects"]]
    missing = [[i, ids.count(i) - have.count(i)] for i in dict.fromkeys(ids) if ids.count(i) > have.count(i)]
    if missing:
        return loader, {"kind": "missing", "ids": missing}
    rest = iter(have)
    if not all(any(h == i for h in rest) for i in ids):  # the required ids, in order, among the Loader's
        return loader, {"kind": "order", "ids": ids}
    return preset, None


def captured_chain(preset, effective):
    """The FX chain a preset saved from a strip holds: the strip preset's own when it has one (applied or not: an effect this machine
    lacks is never dropped), else what the strip runs (its Loader's chain); None: no FX."""
    chain = preset if preset and preset["effects"] else effective
    return chain if chain and chain["effects"] else None


ACTIVE_RAMP_S = 0.005
ADDED_NOISE = ("noise", "signal")  # effects that add a noise of their own (Noise, Radio Tuning): it follows the active audio


def active_gain(active, n: int, total: int, rate: int):
    """Where a chain's added noise plays, 0..1 per sample of its `total`-sample input (the audio's `n`, then its tails' silence): 1 on the
    `active` [first, last) intervals of the audio -- its owner's regions on its timeline (None: all of it) --, 0 elsewhere and in the tails.
    Each interval fades in and out over ACTIVE_RAMP_S inside it (never at the timeline's start or end). None: 1 everywhere."""
    if active is None:
        if total == n:
            return None
        active = [(0, n)]
    g = np.zeros(total)
    for a, b in active:
        a, b = max(0, a), min(b, n)
        g[a:b] = 1
        k = min(int(ACTIVE_RAMP_S * rate), (b - a) // 2)
        if k and a > 0:
            g[a:a + k] = np.arange(k) / k
        if k and b < total:
            g[b - k:b] = (k - np.arange(k)) / k
    return g


def apply_fx_chain(audio: dict, chain, extend: bool = False, active=None) -> dict:
    """`audio` through the enabled effects of `chain` in order; no chain, an empty one or only disabled effects: the very same AUDIO. An
    effect that rings on (cinematic_fx.tail_seconds: reverb, echo, radio end sounds) gets the chain's tails as silence after the audio, then
    the timeline is kept: the same length, a 10 ms fade only where a tail is cut. `extend` (where the caller's timeline can grow): an
    effect's Extend Duration on keeps the tail, up to where it falls below -96 dBFS. `active`: the audio's active samples (active_gain)."""
    on = [fx for fx in (chain or {}).get("effects", []) if fx["enabled"]]
    rate = audio["sample_rate"]
    tail = math.ceil(sum(cinematic_fx.tail_seconds(fx["id"], fx["params"], rate) for fx in on) * rate)
    n = audio["waveform"].shape[-1]
    if tail:
        w = audio["waveform"]
        audio = {"waveform": torch.cat([w, w.new_zeros(*w.shape[:-1], tail)], dim=-1), "sample_rate": rate}
    dry = audio
    gain = active_gain(active, n, n + tail, rate) if any(fx["id"] in ADDED_NOISE for fx in on) else None
    for fx in on:
        run = EFFECTS[fx["id"]][1]
        if fx["id"] == "radio_events":
            audio = run(audio, fx["params"], dry)  # its transmissions: the chain's input
        elif fx["id"] in ADDED_NOISE and gain is not None:
            audio = run(audio, fx["params"], active=gain)
        else:
            audio = run(audio, fx["params"])
    if not tail:
        return audio
    w = audio["waveform"]
    if extend and any(fx["params"].get("extend", 0) >= 0.5 for fx in on):
        loud = torch.nonzero(w.abs().amax(dim=tuple(range(w.dim() - 1))) > TAIL_FLOOR)
        return {"waveform": w[..., :max(n, int(loud[-1]) + 1 if len(loud) else 0)].clone(), "sample_rate": rate}
    cut = w[..., n:]
    w = w[..., :n].clone()
    if n and cut.abs().max() > 1e-5:  # a tail is cut: faded, never a click
        f = min(n, round(TAIL_FADE_S * rate))
        w[..., n - f:] *= 0.5 + 0.5 * torch.cos(torch.linspace(0, math.pi, f, dtype=w.dtype, device=w.device))
    return {"waveform": w, "sample_rate": rate}


class FxLoaderNexusTools(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id="NexusTools_FxLoader",
            display_name="FX Loader - NexusTools",
            category="NexusTools/Audio",
            description="An ordered FX chain (configuration only, no audio) for a Mixer or Voice Changer FX input: De-Plosive, "
                        "Compressor, Limiter, Gate / Expander, Stereo Width, Saturation / Distortion, Gain, and the cinematic effects "
                        "(Tone, Device, Noise, Signal, Radio Events, Space, Reverse Reverb, Echo, Modulation, Pitch Shift, Perspective) "
                        "with a catalogue of presets by family.",
            inputs=[io.String.Input("chain", default=json.dumps({"schema_version": SCHEMA_VERSION, "effects": []}), socketless=True,
                                    tooltip="The node's FX chain (edited on the node).")],
            outputs=[FxChain.Output("fx", tooltip="The FX chain. The node it is connected to runs it.")],
        )

    @classmethod
    def execute(cls, chain: str) -> io.NodeOutput:
        return io.NodeOutput(parse_fx_chain(chain))
