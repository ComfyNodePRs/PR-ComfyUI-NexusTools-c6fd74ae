"""The files of the NexusTools checkpoints kept in ComfyUI's temp directory -- the Regenerate boundary audio and the Speaker Continue
output: where a generation file lives, how a tensor is stored compactly, how a NEW generation is written without ever replacing one, and
how a file is verified or deleted. Ids, payloads, their validation and loading stay with each store. Also the rule the gate nodes' Continue
records follow (Mixer, Voice Changer, Preview Audio, Save Audio, Save Video): the newest per owner, the older ones deleted.
"""

import os
import secrets
import time
import zipfile

import folder_paths
import torch


def temp_directory(temp_dir=None) -> str:
    return os.path.abspath(temp_dir if temp_dir is not None else folder_paths.get_temp_directory())


def file_in(base: str, name: str, error) -> str:
    """`name` directly inside `base`; the store's own `error` class when it would land anywhere else."""
    path = os.path.join(base, name)
    if os.path.dirname(os.path.abspath(path)) != base:  # belt and braces: the id shape already makes this impossible
        raise error("checkpoint path escapes the temp directory")
    return path


def compact(t: torch.Tensor) -> torch.Tensor:
    """CPU, detached, contiguous and with a storage that is exactly the tensor: torch.save writes the WHOLE backing storage of a view."""
    t = t.detach().cpu()
    if not t.is_contiguous():
        t = t.contiguous()
    if t.untyped_storage().nbytes() != t.numel() * t.element_size():
        t = t.clone()
    return t


def write_new_generation(slot_key: str, data, temp_dir, path_of):
    """torch.save of `data` as a NEW generation of `slot_key` ({generation_id, path, bytes, seconds}); None when no unique id was found.
    `path_of(generation_id, base)` is the store's own checkpoint_path.

    Candidate file -> close -> rename to the (new) final name. The final name never exists (fresh random token; a collision is retried);
    os.rename refuses to overwrite on Windows and the exists-check covers POSIX, so an existing checkpoint is never replaced, and a reader
    never sees a half-written file under a final name."""
    base = temp_directory(temp_dir)
    os.makedirs(base, exist_ok=True)
    t0 = time.perf_counter()
    for _ in range(4):
        generation_id = f"{slot_key}-g{secrets.token_hex(8)}"
        final = path_of(generation_id, base)
        if os.path.exists(final):
            continue
        candidate = f"{final}.tmp-{os.getpid()}-{time.time_ns()}"
        try:
            with open(candidate, "wb") as f:
                torch.save(data, f)
            os.rename(candidate, final)
        except BaseException:
            try:
                os.remove(candidate)
            except OSError:
                pass
            raise
        return {"generation_id": generation_id, "path": final, "bytes": os.path.getsize(final), "seconds": time.perf_counter() - t0}
    return None


def verify_file(path: str):
    """None when the file is a COMPLETE checkpoint archive, otherwise a short reason. torch.save writes a zip whose entries carry CRC32:
    reading the archive once (no tensor is built, nothing is kept open) catches a truncated file, garbage and flipped bits, which a mere
    existence check cannot."""
    if not os.path.isfile(path):
        return "missing"
    try:
        with zipfile.ZipFile(path) as archive:
            bad = archive.testzip()
            names = archive.namelist()
    except Exception as e:  # BadZipFile, truncated, OSError ...
        return f"corrupt ({type(e).__name__})"
    if bad is not None:
        return f"corrupt (bad entry {bad})"
    if not any(n.endswith("data.pkl") for n in names):
        return "not a checkpoint archive"
    return None


def delete_file(path: str) -> bool:
    """True = deleted, False = it was not there. A real failure (e.g. the file is held open) raises OSError for the caller to report."""
    try:
        os.remove(path)
    except FileNotFoundError:
        return False
    return True


# --- a node's Continue records: the newest KEPT_COPIES per owner ("<workflow id>|<node id>": a root node of a workflow) --------------------
# For this server's life (ComfyUI empties its temp folder when it starts). Several, not one: a workflow open in several tabs (the same file
# twice, a duplicate) sends one id -- each tab's waiting run keeps its copy while it is among the newest.
KEPT_COPIES = 3


def queued_inputs(class_type: str) -> list[dict]:
    """The inputs of every `class_type` node of a prompt running or waiting in the server queue: what they name is never deleted."""
    try:
        from server import PromptServer
    except Exception:
        return []
    queue = getattr(getattr(PromptServer, "instance", None), "prompt_queue", None)
    if queue is None:
        return []
    running, pending = queue.get_current_queue_volatile()
    return [n.get("inputs") or {} for item in running + pending for n in item[2].values() if isinstance(n, dict) and n.get("class_type") == class_type]


def keep_newest(kept: dict, owner: str | None, name: str | None, drop, busy: set):
    """`owner`'s newest record is now `name`'s (None: none new): its records older than the newest KEPT_COPIES go (`drop(name)`), but for those
    in `busy` (a queued Continue's: a later run drops them) and one `drop` fails on (held open: retried then)."""
    if owner is None:
        return
    names = kept.get(owner, []) + ([name] if name else [])
    kept[owner] = _dropped(owner, names[:-KEPT_COPIES], drop, busy) + names[-KEPT_COPIES:]


def forget_owner(kept: dict, owner: str, drop, busy: set):
    """A deleted node's records: all of them go, but for those `busy` keeps (they stay listed: dropped by a later run, or at restart)."""
    left = _dropped(owner, kept.pop(owner, []), drop, busy)
    if left:
        kept[owner] = left


def _dropped(owner: str, names: list, drop, busy: set) -> list:
    """`names` dropped (each remembered as `owner`'s, for `lost`); the ones left (busy, or a failed drop)."""
    left = []
    for name in names:
        try:
            if name in busy:
                left.append(name)
            else:
                drop(name)
                _pruned[name] = owner
        except OSError:
            left.append(name)
    for old in list(_pruned)[:-PRUNED_KEPT]:
        del _pruned[old]
    return left


# --- a node's results generation: its owner's next Run runs it afresh ---------------------------------------------------------------------
# ComfyUI caches a node's output by its inputs, never by workflow, and keeps older entries (the RAM-pressure policy). So a cached run can name
# a record pruned since, and a result Clear Results let go of would come back from the cache. A node with the hidden `workflow_id` input (the
# browser fills it in when a run is queued, web/nexustools_clear_results.js) returns its owner's generation from fingerprint_inputs: a `bump`
# makes that one node of that one workflow -- not another workflow's node with the same id -- miss its older cache entries, once. Those entries
# are only unreachable: ComfyUI's cache frees them under its own policy. For this server's life, like the cache itself.
# Owner: "<workflow id>|<prompt node id>" ("<instance>:<inner>" inside a subgraph). Without a workflow id (a direct API prompt): always 0.
_generations: dict[str, int] = {}
_pruned: dict[str, str] = {}  # record name -> its owner, for the newest PRUNED_KEPT records dropped
PRUNED_KEPT = 256


def generation(workflow_id: str, hidden) -> int:
    unique = None if hidden is None else hidden.unique_id
    return _generations.get(f"{workflow_id}|{unique}", 0) if workflow_id and unique is not None else 0


def bump(owner: str):
    _generations[owner] = _generations.get(owner, 0) + 1


def lost(name: str):
    """A Continue found record `name` gone: the owner it was dropped from runs its node afresh at its next Run (a cached run names it)."""
    owner = _pruned.pop(name, None)
    if owner is not None:
        bump(owner)


def owner_of(hidden) -> str | None:
    """The owner of a node's records: "<workflow id>|<node id>" for a root node of a workflow; None inside a subgraph ("<instance>:<inner>",
    which keeps none) or for a direct call."""
    unique = None if hidden is None else hidden.unique_id
    if unique is None or ":" in str(unique):
        return None
    return f"{((hidden.extra_pnginfo or {}).get('workflow') or {}).get('id', '')}|{unique}"
