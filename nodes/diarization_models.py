"""Diarization models: the catalogue, availability detection and the runtime bundle.

Exactly four configurations are supported; the Diarization Models Loader enables at most ONE of them:

    A  SortFormer v2.1                                (sortformer_v2_1)
    B  Sherpa - Pyannote 3.0 + ERes2Net Base          (sherpa_pyannote_3_0_eres2net_base)
    C  Nemotron-3 Diarization                         (nemotron3_diarization)
    D  ERes2Net Fixed Centroids                       (eres2net_fixed_centroid; the two files of B)

This module is the single source of truth for them -- labels, stable ids, the exact
required relative paths, the Python packages each one needs and which documentation page
explains its installation. The model-status endpoint (diarization_models_api.py) serves this
data to the frontend, so no file name is ever duplicated in JavaScript.

What lives here, and what deliberately does not:

* DETECTION only looks the exact supported relative paths up through
  folder_paths.get_full_path("diarization", path): every registered root counts
  (ComfyUI/models/diarization and any `diarization:` entry of extra_model_paths.yaml),
  nothing is scanned, unsupported ONNX files are never looked at, and each required file
  of one configuration may come from a different registered root. The Python packages are
  probed with importlib.util.find_spec -- the heavy backend modules are NOT imported.
* Nothing is ever downloaded, installed or written. Download links live in the Markdown
  documentation under web/docs/models/<id>/ (NexusTools Help), never in Python.
* The bundle is what the loader node outputs (NEXUSTOOLS_DIARIZATION_MODELS). It never
  raises because a model is missing: it REPORTS (status, missing_files) so a Manual-only
  workflow keeps working. The consumer decides -- DiarizationModelsBundle.resolve() holds
  the exact rules Speaker Diarization applies.
* Backend construction is LAZY: DiarizationModelEntry.load() imports the backend module and
  builds the ONNX / Sherpa session only when a consumer really needs that model, memoises the
  resulting DiarizationBackendHandle, and never keeps it out of the entry's pickled state.
"""

import importlib.util
import os
from dataclasses import dataclass, field
from typing import Any, Callable, Optional

import folder_paths

from .diarization_common import DIARIZATION_MODEL_CATEGORY, DiarizationBackendHandle

BUNDLE_SCHEMA_VERSION = 1

# --- availability states ----------------------------------------------------------
STATUS_READY = "ready"  # every required file found AND every required Python package importable
STATUS_MISSING = "missing"  # none of the required files found
STATUS_INCOMPLETE = "incomplete"  # some required files found, at least one missing
STATUS_RUNTIME_MISSING = "runtime_missing"  # every required file found, a required Python package unavailable


# --- the catalogue ----------------------------------------------------------------

@dataclass(frozen=True)
class RequiredFile:
    key: str  # what the backend constructor calls it ("model", "segmentation", "embedding")
    relative_path: str  # POSIX-style, relative to a registered `diarization` model root


@dataclass(frozen=True)
class DiarizationModelSpec:
    slot: str  # "a" | "b" | "c" | "d"
    preset_id: str  # stable id
    label: str  # the label users see (the Loader's switches, status and error messages)
    backend_id: str  # DiarizationBackendHandle.backend_id
    required_files: tuple[RequiredFile, ...]
    # (top-level module probed with find_spec -- never imported here --, pip distribution name for messages), all required
    runtime: tuple[tuple[str, str], ...]
    help_document: str  # NexusTools Help document id (web/docs/<id>/en_US.md), e.g. "models/sortformer_v2_1"
    automatic_speaker_count: bool = True  # False: num_speakers 0 (auto) is refused before anything runs


DIARIZATION_MODEL_SPECS: tuple[DiarizationModelSpec, ...] = (
    DiarizationModelSpec(
        slot="a",
        preset_id="sortformer_v2_1",
        label="SortFormer v2.1",
        backend_id="sortformer_v2_1",
        required_files=(RequiredFile("model", "diar_streaming_sortformer_4spk-v2.1.onnx"),),
        runtime=(("onnxruntime", "onnxruntime"),),
        help_document="models/sortformer_v2_1",
    ),
    DiarizationModelSpec(
        slot="b",
        preset_id="sherpa_pyannote_3_0_eres2net_base",
        label="Sherpa - Pyannote 3.0 + ERes2Net Base",
        backend_id="sherpa_pyannote_eres2net",
        required_files=(
            RequiredFile("segmentation", "sherpa-onnx-pyannote-segmentation-3-0/model.onnx"),
            RequiredFile("embedding", "3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx"),
        ),
        runtime=(("sherpa_onnx", "sherpa-onnx"),),
        help_document="models/sherpa_pyannote_3_0_eres2net_base",
    ),
    DiarizationModelSpec(
        slot="c",
        preset_id="nemotron3_diarization",
        label="Nemotron-3 Diarization",
        backend_id="nemotron3",
        required_files=(RequiredFile("model", "Nemotron-3-Diarization.nemo"),),
        # torch is ComfyUI itself; torchaudio (resampling) is the one package the backend needs on top of it
        runtime=(("torchaudio", "torchaudio"),),
        help_document="models/nemotron3_diarization",
    ),
    DiarizationModelSpec(
        slot="d",
        preset_id="eres2net_fixed_centroid",
        label="ERes2Net Fixed Centroids",
        backend_id="eres2net_fixed_centroid",
        # the very files of model B, used by a different algorithm (eres2net_fixed_centroid.py)
        required_files=(
            RequiredFile("segmentation", "sherpa-onnx-pyannote-segmentation-3-0/model.onnx"),
            RequiredFile("embedding", "3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx"),
        ),
        # sherpa-onnx computes the embeddings, onnxruntime runs the segmentation model directly
        runtime=(("sherpa_onnx", "sherpa-onnx"), ("onnxruntime", "onnxruntime")),
        help_document="models/eres2net_fixed_centroid",
        automatic_speaker_count=False,
    ),
)
SPEC_BY_SLOT: dict[str, DiarizationModelSpec] = {s.slot: s for s in DIARIZATION_MODEL_SPECS}


# --- lazy backend construction ------------------------------------------------------
# One constructor per backend; the backend module (and through it onnxruntime / sherpa_onnx)
# is imported only when a consumer really loads that model.

def _construct_sortformer_v2_1(paths: dict[str, str]):
    from .sortformer_v2_1 import SortFormerV21Backend

    return SortFormerV21Backend(paths["model"])


def _construct_sherpa_pyannote_eres2net(paths: dict[str, str]):
    from .sherpa_pyannote_eres2net import SherpaPyannoteEres2NetBackend

    return SherpaPyannoteEres2NetBackend(paths["segmentation"], paths["embedding"])


def _construct_eres2net_fixed_centroid(paths: dict[str, str]):
    from .eres2net_fixed_centroid import Eres2NetFixedCentroidBackend

    return Eres2NetFixedCentroidBackend(paths["segmentation"], paths["embedding"])


def _construct_nemotron3(paths: dict[str, str]):
    from .nemotron3_backend import Nemotron3Backend

    return Nemotron3Backend(paths["model"])


_BACKEND_CONSTRUCTORS: dict[str, Callable[[dict[str, str]], Any]] = {
    "sortformer_v2_1": _construct_sortformer_v2_1,
    "sherpa_pyannote_eres2net": _construct_sherpa_pyannote_eres2net,
    "nemotron3": _construct_nemotron3,
    "eres2net_fixed_centroid": _construct_eres2net_fixed_centroid,
}


# --- detection --------------------------------------------------------------------

Resolver = Callable[[str], Optional[str]]  # relative path -> absolute path of an existing file, or None
RuntimeCheck = Callable[[str], bool]  # top-level module name -> importable?


def default_resolver(relative_path: str) -> Optional[str]:
    """Exact-path lookup across every registered `diarization` root (no scanning)."""
    return folder_paths.get_full_path(DIARIZATION_MODEL_CATEGORY, relative_path)


def default_runtime_check(module_name: str) -> bool:
    """True when the module can be found, WITHOUT importing it."""
    try:
        return importlib.util.find_spec(module_name) is not None
    except (ImportError, ValueError, AttributeError):
        return False


class DiarizationModelsError(ValueError):
    """A configuration that a consumer cannot use (raised by resolve() / load(), never by the loader)."""


@dataclass
class DiarizationModelEntry:
    """One runtime entry of the bundle (slot A, B, C or D)."""

    spec: DiarizationModelSpec
    enabled: bool
    status: str
    resolved_paths: dict[str, str]  # key -> absolute path, ONLY the files that were found
    missing_files: tuple[str, ...]  # relative paths that were not found
    missing_packages: tuple[str, ...]  # required Python packages that cannot be imported
    _handle: Optional[DiarizationBackendHandle] = field(default=None, repr=False, compare=False)

    @property
    def slot(self) -> str:
        return self.spec.slot

    @property
    def label(self) -> str:
        return self.spec.label

    @property
    def preset_id(self) -> str:
        return self.spec.preset_id

    @property
    def backend_id(self) -> str:
        return self.spec.backend_id

    @property
    def runtime_available(self) -> bool:
        return not self.missing_packages

    @property
    def ready(self) -> bool:
        return self.status == STATUS_READY

    @property
    def loaded(self) -> bool:
        return self._handle is not None

    def problem(self) -> str:
        """Why this entry cannot be used ('' when it is ready)."""
        who = f"Diarization model {self.slot.upper()} ({self.label})"
        how = " Open 'Installation instructions' in the Diarization Models Loader."
        if self.status == STATUS_MISSING:
            return (
                f"{who} is not installed: none of its required files were found in the registered "
                f"'{DIARIZATION_MODEL_CATEGORY}' model folders: {', '.join(self.missing_files)}. "
                "Models are not downloaded automatically." + how
            )
        if self.status == STATUS_INCOMPLETE:
            return (
                f"{who} is incomplete: required file(s) not found in the registered "
                f"'{DIARIZATION_MODEL_CATEGORY}' model folders: {', '.join(self.missing_files)}." + how
            )
        if self.status == STATUS_RUNTIME_MISSING:
            names = " and ".join(f"'{package}'" for package in self.missing_packages)
            what = "package, which is" if len(self.missing_packages) == 1 else "packages, which are"
            return (
                f"{who} needs the {names} Python {what} not installed in this "
                "ComfyUI environment. It is never installed automatically." + how
            )
        return ""

    def load(self) -> DiarizationBackendHandle:
        """The backend handle, built on first use and memoised. Imports the backend module
        (and its runtime) only here. Raises when the entry is not ready; a construction
        failure is not memoised (the next call tries again)."""
        if self._handle is None:
            if not self.ready:
                raise DiarizationModelsError(self.problem())
            try:
                resources = _BACKEND_CONSTRUCTORS[self.spec.backend_id](self.resolved_paths)
            except Exception as e:
                raise RuntimeError(
                    f"Failed to load diarization model {self.slot.upper()} ({self.label}) from "
                    f"{self.resolved_paths!r}: {e}"
                ) from e
            self._handle = DiarizationBackendHandle(
                backend_id=self.spec.backend_id, model_paths=dict(self.resolved_paths), resources=resources
            )
        return self._handle

    def __getstate__(self):
        # A live ONNX / Sherpa session must never be serialised: it is rebuilt lazily.
        state = dict(self.__dict__)
        state["_handle"] = None
        return state

    def to_status_dict(self, include_enabled: bool = True) -> dict:
        """JSON-safe description. No absolute path, no backend object."""
        out = {
            "slot": self.slot,
            "id": self.spec.preset_id,
            "label": self.label,
            "status": self.status,
            "required_files": [f.relative_path for f in self.spec.required_files],
            "missing_files": list(self.missing_files),
            "runtime": {"package": ", ".join(package for _, package in self.spec.runtime), "available": self.runtime_available},
            "help_document": self.spec.help_document,
        }
        if include_enabled:
            out["enabled"] = self.enabled
        return out


def detect_model(
    spec: DiarizationModelSpec,
    enabled: bool = True,
    *,
    resolver: Optional[Resolver] = None,
    runtime_check: Optional[RuntimeCheck] = None,
) -> DiarizationModelEntry:
    """Availability of ONE supported configuration. Files are judged first (missing >
    incomplete), the runtime only matters once every required file is there."""
    resolver = resolver or default_resolver
    runtime_check = runtime_check or default_runtime_check

    found: dict[str, str] = {}
    missing: list[str] = []
    for required in spec.required_files:
        path = resolver(required.relative_path)
        if path:
            found[required.key] = path
        else:
            missing.append(required.relative_path)
    missing_packages = tuple(package for module, package in spec.runtime if not runtime_check(module))

    if not found:
        status = STATUS_MISSING
    elif missing:
        status = STATUS_INCOMPLETE
    elif missing_packages:
        status = STATUS_RUNTIME_MISSING
    else:
        status = STATUS_READY
    return DiarizationModelEntry(
        spec=spec,
        enabled=bool(enabled),
        status=status,
        resolved_paths=found,
        missing_files=tuple(missing),
        missing_packages=missing_packages,
    )


# --- the bundle -------------------------------------------------------------------

@dataclass
class DiarizationModelsBundle:
    """The NEXUSTOOLS_DIARIZATION_MODELS value: every slot, always in the order A, B, C, D."""

    entries: tuple[DiarizationModelEntry, ...]
    schema_version: int = BUNDLE_SCHEMA_VERSION

    def entry(self, slot: str) -> DiarizationModelEntry:
        for e in self.entries:
            if e.slot == slot:
                return e
        raise KeyError(slot)

    def resolve(self) -> DiarizationModelEntry:
        """The model Speaker Diarization runs: the ONE enabled model, which must be ready. No model enabled, or more
        than one, is an error -- nothing is ever chosen for the user."""
        enabled = [e for e in self.entries if e.enabled]
        if not enabled:
            raise DiarizationModelsError(
                "Automatic diarization requires one enabled diarization model: turn on A, B, C or D in the "
                "Diarization Models Loader."
            )
        if len(enabled) > 1:
            raise DiarizationModelsError(
                f"Only one diarization model can be enabled, but the Diarization Models Loader has "
                f"{' and '.join(e.slot.upper() for e in enabled)} enabled: switch all but one off."
            )
        chosen = enabled[0]
        if not chosen.ready:
            raise DiarizationModelsError(chosen.problem())
        return chosen

    def to_status_dict(self) -> dict:
        return {"schema_version": self.schema_version, "models": [e.to_status_dict() for e in self.entries]}

    def fingerprint(self) -> tuple:
        """Changes whenever anything a consumer could observe changes: an enable flag, a
        status, a resolved path or the size / mtime of any resolved file. Used as the
        loader's IS_CHANGED value, so a model file appearing, disappearing or being
        replaced re-executes the loader (and, through the cache key, its consumers)."""
        rows = []
        for e in self.entries:
            files = []
            for key in sorted(e.resolved_paths):
                path = e.resolved_paths[key]
                try:
                    stat = os.stat(path)
                    files.append((key, path, stat.st_mtime_ns, stat.st_size))
                except OSError:
                    files.append((key, path, None, None))
            rows.append((e.slot, e.enabled, e.status, tuple(files), e.missing_files, e.missing_packages))
        return (self.schema_version, tuple(rows))


def build_bundle(
    enable_a: bool = True,
    enable_b: bool = False,
    enable_c: bool = False,
    enable_d: bool = False,
    *,
    resolver: Optional[Resolver] = None,
    runtime_check: Optional[RuntimeCheck] = None,
) -> DiarizationModelsBundle:
    enabled = {"a": enable_a, "b": enable_b, "c": enable_c, "d": enable_d}
    return DiarizationModelsBundle(
        entries=tuple(
            detect_model(spec, enabled[spec.slot], resolver=resolver, runtime_check=runtime_check)
            for spec in DIARIZATION_MODEL_SPECS
        )
    )


def catalogue_status_payload(
    *, resolver: Optional[Resolver] = None, runtime_check: Optional[RuntimeCheck] = None
) -> dict:
    """What GET /nexustools/diarization/models returns: the catalogue with its current
    availability (no enable flags -- those belong to each loader node)."""
    entries = [
        detect_model(spec, True, resolver=resolver, runtime_check=runtime_check) for spec in DIARIZATION_MODEL_SPECS
    ]
    return {
        "schema_version": BUNDLE_SCHEMA_VERSION,
        "models": [e.to_status_dict(include_enabled=False) for e in entries],
    }
