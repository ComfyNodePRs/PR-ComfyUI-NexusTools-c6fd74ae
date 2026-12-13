"""Diarization Models Loader - NexusTools.

Phase 5B. Reports which of the supported diarization
configurations are installed and lets ONE of them be switched on (or none), then outputs ONE
NEXUSTOOLS_DIARIZATION_MODELS bundle (see diarization_models.py for the catalogue, the
detection rules and the bundle):

    A  SortFormer v2.1                                (on by default)
    B  Sherpa - Pyannote 3.0 + ERes2Net Base
    C  Nemotron-3 Diarization
    D  ERes2Net Fixed Centroids

The switches are exclusive: web/diarization_models_loader.js turns the others off when one is
switched on. A prompt that still has several on is refused by DiarizationModelsBundle.resolve.

This node NEVER raises because a model is missing, incomplete or its Python runtime is
unavailable: it returns the bundle with an honest status per model, so a Manual Selection
workflow keeps working. Whether the chosen configuration is acceptable is the consuming
Speaker Diarization node's decision (DiarizationModelsBundle.resolve). No backend is
constructed here either -- the ONNX / Sherpa sessions are built lazily, on first real use.

enable_a / enable_b / enable_c / enable_d are ordinary schema BOOLEAN inputs (so they are part of the prompt and
the cache key) with no socket. Since Phase 7A the frontend shows them as NATIVE ComfyUI switches
(no custom on / off labels, so the Vue renderer draws its own switch and the classic canvas its
own toggle); their display name carries the model identity ("A · SortFormer v2.1"), taken from
the catalogue like every other model label. web/diarization_models_loader.js adds the live status
lines and the Refresh button around them; nothing downstream can change the switches.

enable_c and enable_d are OPTIONAL: a workflow or API prompt saved before model C (or D) existed has no
value for it, which means off.

The bundle only describes the models: the enabled one is built on demand by
DiarizationModelEntry.load() when Speaker Diarization - NexusTools runs.
"""

from comfy_api.latest import io

from .diarization_common import DiarizationModelsType
from .diarization_models import SPEC_BY_SLOT, DiarizationModelsBundle, build_bundle

_A, _B, _C, _D = SPEC_BY_SLOT["a"], SPEC_BY_SLOT["b"], SPEC_BY_SLOT["c"], SPEC_BY_SLOT["d"]


class DiarizationModelsLoaderNexusTools(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id="NexusTools_DiarizationModelsLoader",
            display_name="Diarization Models Loader - NexusTools",
            category="NexusTools/Diarization",
            description=(
                "Detects the supported diarization models (A = SortFormer v2.1, B = Sherpa - Pyannote 3.0 + "
                "ERes2Net Base, C = Nemotron-3 Diarization, D = ERes2Net Fixed Centroids) in the registered 'diarization' model folders and outputs "
                "them as one bundle. "
                "Models are never downloaded or installed automatically; a missing model is reported, not raised."
            ),
            inputs=[
                io.Boolean.Input(
                    "enable_a",
                    display_name=f"A · {_A.label}",
                    default=True,
                    socketless=True,
                    tooltip=f"Use model A ({_A.label}). Switching one model on switches the others off.",
                ),
                io.Boolean.Input(
                    "enable_b",
                    display_name=f"B · {_B.label}",
                    default=False,
                    socketless=True,
                    tooltip=f"Use model B ({_B.label}). Switching one model on switches the others off.",
                ),
                io.Boolean.Input(
                    "enable_c",
                    display_name=f"C · {_C.label}",
                    default=False,
                    optional=True,
                    socketless=True,
                    tooltip=f"Use model C ({_C.label}). Switching one model on switches the others off.",
                ),
                io.Boolean.Input(
                    "enable_d",
                    display_name=f"D · {_D.label}",
                    default=False,
                    optional=True,
                    socketless=True,
                    tooltip=(
                        f"Use model D ({_D.label}). Requires an explicit speaker count (num_speakers 1-4 on the Speaker). "
                        "Switching one model on switches the others off."
                    ),
                ),
            ],
            outputs=[
                DiarizationModelsType.Output(display_name="diarization_models"),
            ],
        )

    @classmethod
    def execute(cls, enable_a: bool = True, enable_b: bool = False, enable_c: bool = False, enable_d: bool = False) -> io.NodeOutput:
        bundle: DiarizationModelsBundle = build_bundle(bool(enable_a), bool(enable_b), bool(enable_c), bool(enable_d))
        return io.NodeOutput(bundle)

    @classmethod
    def fingerprint_inputs(cls, enable_a: bool = True, enable_b: bool = False, enable_c: bool = False, enable_d: bool = False):
        # ComfyUI's own input signature already covers the switches; this adds what is
        # NOT an input: every status, resolved path and file size / mtime, so a model file
        # appearing, disappearing or being replaced (or a runtime appearing) re-executes the
        # loader -- and, through the cache key, whatever consumes its bundle.
        return build_bundle(bool(enable_a), bool(enable_b), bool(enable_c), bool(enable_d)).fingerprint()
