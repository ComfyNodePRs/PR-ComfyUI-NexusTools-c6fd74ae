"""Model discovery from injected roots: a model is chosen by the name of a first-level directory under a root, and its five VC
artifacts must sit together in exactly one directory somewhere below it (the shipped folder is a cache container)."""

import hashlib
import os
from dataclasses import dataclass

ARTIFACT_NAMES = ("cosyvoice3.yaml", "flow.pt", "hift.pt", "speech_tokenizer_v3.onnx", "campplus.onnx")

# Fun-CosyVoice3-0.5B-2512, Hugging Face revision 29e01c4e8d000f4bcd70751be16fa94bf3d85a18: (size, sha256)
V1_ARTIFACTS = {
    "cosyvoice3.yaml": (6934, "f5a6b2c6f05139d0f18861a1fe506f751e787026b77c05f7e8fef9f8a4405965"),
    "flow.pt": (1329116148, "a6fab32a7825e5b0bc855ddd948f8db9370b0a786fbc249caa4595e95b608e4b"),
    "hift.pt": (83202622, "b279d7641eb97ae55b3b540cfba4f953c26492a2df758328a89a4d007ab87a65"),
    "speech_tokenizer_v3.onnx": (969451503, "23236a74175dbdda47afc66dbadd5bcb41303c467a57c261cb8539ad9db9208d"),
    "campplus.onnx": (28303423, "a6ac6a63997761ae2997373e2ee1c47040854b4b759ea41ec48e4e42df0f4d73"),
}


@dataclass(frozen=True)
class ModelArtifacts:
    selection_name: str
    container_dir: str
    payload_dir: str
    paths: dict
    fingerprint: tuple


def _real(path):
    return os.path.normcase(os.path.realpath(path))


def _is_link(path):
    return os.path.islink(path) or os.path.isjunction(path)


def _check_name(name):
    if (not isinstance(name, str) or not name or name != name.strip() or name in (".", "..") or os.path.isabs(name)
            or any(c in name for c in ("/", "\\", ":")) or os.path.basename(name) != name):
        raise ValueError(f"Invalid model name {name!r}: expected the name of a folder directly inside a cosyvoice model folder.")


def list_model_names(roots):
    names = set()
    for root in roots:
        if os.path.isdir(root):
            with os.scandir(root) as it:
                names.update(e.name for e in it if e.is_dir())
    return tuple(sorted(names, key=str.lower))


def _find_container(name, roots):
    found = {}
    for root in roots:
        candidate = os.path.join(root, name)
        if os.path.isdir(candidate):
            found.setdefault(_real(candidate), candidate)
    if not found:
        raise FileNotFoundError(f"Model '{name}' not found in the cosyvoice model folders: {list(roots)}")
    if len(found) > 1:
        raise ValueError(f"Model name '{name}' is ambiguous, it exists in several model folders: {sorted(found.values())}")
    return next(iter(found.values()))


def _find_payload(container):
    container_real = _real(container)
    complete, best = [], (0, None)
    for dirpath, dirnames, filenames in os.walk(container):
        dirnames[:] = [d for d in dirnames if not _is_link(os.path.join(dirpath, d))]
        present = [n for n in ARTIFACT_NAMES if n in filenames and os.path.isfile(os.path.join(dirpath, n)) and not _is_link(os.path.join(dirpath, n))]
        if len(present) > best[0]:
            best = (len(present), dirpath)
        if len(present) == len(ARTIFACT_NAMES):
            if all(os.path.commonpath([container_real, _real(os.path.join(dirpath, n))]) == container_real for n in ARTIFACT_NAMES):
                complete.append(dirpath)
    if not complete:
        missing = list(ARTIFACT_NAMES) if best[1] is None else [n for n in ARTIFACT_NAMES if not os.path.isfile(os.path.join(best[1], n))]
        raise FileNotFoundError(f"Model folder '{container}' is incomplete: no folder holds all of {list(ARTIFACT_NAMES)} (missing: {missing}).")
    if len(complete) > 1:
        raise ValueError(f"Model folder '{container}' is ambiguous: several folders hold a complete model: {complete}")
    return complete[0]


def resolve_model(selection_name, roots):
    _check_name(selection_name)
    container = _find_container(selection_name, roots)
    payload = _find_payload(container)
    paths = {n: os.path.join(payload, n) for n in ARTIFACT_NAMES}
    fingerprint = tuple(sorted((os.path.relpath(p, container), os.stat(p).st_size, os.stat(p).st_mtime_ns) for p in paths.values()))
    return ModelArtifacts(selection_name, container, payload, paths, fingerprint)


def validate_v1_hashes(artifacts) -> dict:
    """{file name: its SHA-256}, read from the files themselves, once each matches the supported V1 file."""
    digests = {}
    for name, (size, digest) in V1_ARTIFACTS.items():
        path = artifacts.paths[name]
        if os.path.getsize(path) != size:
            raise ValueError(f"{name} has an unexpected size ({os.path.getsize(path)} bytes, expected {size}): unsupported or corrupted model file.")
        h = hashlib.sha256()
        with open(path, "rb") as f:
            for chunk in iter(lambda: f.read(1 << 22), b""):
                h.update(chunk)
        if h.hexdigest() != digest:
            raise ValueError(f"{name} does not match the supported Fun-CosyVoice3-0.5B-2512 file (sha256 {h.hexdigest()}).")
        digests[name] = h.hexdigest()
    return digests
