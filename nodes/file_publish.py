"""Publishing an encoded file without ever overwriting one, shared by Save Audio and Save Video: the file is encoded to a staging file in its
destination folder, then hard-linked to its final name. How that name is chosen (counter, separators, tokens) stays with each node. Before it
is published, the workflow of the run may be written into the staging file's metadata (embed_workflow).
"""

import json
import os
import shutil
import struct
import tempfile

import av

from comfy.cli_args import args

# The muxers whose files hold a workflow as ComfyUI's own saves do (a "workflow" tag): FLAC, MP3 and MP4 on the file, Ogg Opus on its
# stream (OpusTags), Matroska on the file; a WAV file in its own RIFF chunk (WAV_WORKFLOW_CHUNK), which web/nexustools_image_drop.js reads.
WORKFLOW_MUXERS = frozenset({"flac", "mp3", "opus", "mp4", "matroska", "wav"})
# The workflow JSON (UTF-8) of a WAV file: a chunk just before its data, which every RIFF reader skips as unknown.
WAV_WORKFLOW_CHUNK = b"NXWF"


def workflow_metadata(hidden, embed: bool) -> str | None:
    """The workflow the run was queued with -- the graph the browser sent with it (EXTRA_PNGINFO "workflow"), a Continue's included -- as
    JSON, or None: Embed Workflow off, ComfyUI started with --disable-metadata, or a request without a workflow (an API call)."""
    info = getattr(hidden, "extra_pnginfo", None) if embed and not args.disable_metadata else None
    return json.dumps(info["workflow"]) if isinstance(info, dict) and info.get("workflow") is not None else None


def _wav_with_workflow(source_path: str, path: str, payload: bytes) -> None:
    """`source_path` (a RIFF WAVE file) copied to `path` with `payload` in a WAV_WORKFLOW_CHUNK just before its data chunk -- its other chunks
    and its data as they are, the RIFF size counted again. A file it cannot hold the chunk in raises ValueError."""
    size = os.path.getsize(source_path)
    with open(source_path, "rb") as source:
        head = source.read(12)
        if head[:4] != b"RIFF" or head[8:12] != b"WAVE":
            raise ValueError(f"it is not a RIFF WAVE file ({head[:4]!r}: an RF64 or RIFX file cannot hold it)")
        kept, at = [], 12
        while True:
            header = source.read(8)
            if len(header) < 8:
                raise ValueError("it has no data chunk")
            name, length = header[:4], struct.unpack("<I", header[4:])[0]
            if name == b"data":
                break
            at += 8 + length + (length & 1)
            if at > size:
                raise ValueError(f"its {name!r} chunk runs past the end of the file")
            body = source.read(length + (length & 1))
            if name != WAV_WORKFLOW_CHUNK:  # (a workflow chunk already there is replaced)
                kept.append(header + body)
        chunk = WAV_WORKFLOW_CHUNK + struct.pack("<I", len(payload)) + payload + b"\0" * (len(payload) & 1)
        riff = 4 + sum(map(len, kept)) + len(chunk) + size - at
        if riff > 0xFFFFFFFF:
            raise ValueError("the file would pass the 4 GiB a RIFF file can hold")
        with open(path, "wb") as output:
            output.write(b"RIFF" + struct.pack("<I", riff) + b"WAVE" + b"".join(kept) + chunk + header)
            shutil.copyfileobj(source, output)


def embed_workflow(staging_path: str, muxer: str, workflow: str | None) -> None:
    """Writes `workflow` into the finished staging file's metadata (nothing for None or a muxer outside WORKFLOW_MUXERS): its streams are
    copied packet for packet into a new file of the same muxer -- nothing is encoded again -- with the file's and the streams' other tags
    (WAV: its bytes as they are, the workflow chunk added before its data), whose bytes then become the staging file's (copied over it:
    nothing is ever renamed here). A WAV file that cannot hold it (RF64, RIFX, over 4 GiB, malformed) raises ValueError: never saved
    without the workflow asked for."""
    if workflow is None or muxer not in WORKFLOW_MUXERS:
        return
    fd, rewritten = tempfile.mkstemp(dir=os.path.dirname(staging_path), prefix=".nexustools_workflow_", suffix=".part")
    os.close(fd)
    try:
        if muxer == "wav":
            try:
                _wav_with_workflow(staging_path, rewritten, workflow.encode("utf-8"))
            except ValueError as e:
                raise ValueError(f"Embed Workflow could not write the workflow into this WAV file: {e}. Turn Embed Workflow off to save it without the workflow.") from e
            shutil.copyfile(rewritten, staging_path)
            return
        with av.open(staging_path) as source, av.open(rewritten, mode="w", format=muxer, options={"movflags": "use_metadata_tags+faststart"} if muxer == "mp4" else {}) as output:
            output.metadata.update(source.metadata)
            streams = {}
            for stream in source.streams:
                if stream.type in ("audio", "video"):
                    streams[stream.index] = output.add_stream_from_template(template=stream, opaque=True)
                    streams[stream.index].metadata.update(stream.metadata)
            (output.streams.audio[0] if muxer == "opus" else output).metadata["workflow"] = workflow
            for packet in source.demux(*[source.streams[i] for i in streams]):
                if packet.size:  # (Matroska has packets without a dts: only the empty flush ones are left out)
                    packet.stream = streams[packet.stream.index]
                    output.mux(packet)
        shutil.copyfile(rewritten, staging_path)
    finally:
        if os.path.exists(rewritten):
            os.remove(rewritten)


def staging_file(folder: str, prefix: str, ext: str) -> str:
    """A new, empty `<prefix>...<ext>.part` file in `folder`: mkstemp creates it exclusively, so two writers never share a staging name,
    and it is on the destination's filesystem, so publishing it is a single link."""
    staging_fd, staging_path = tempfile.mkstemp(dir=folder, prefix=prefix, suffix=ext + ".part")
    os.close(staging_fd)
    return staging_path


def remove_staging(staging_path: str) -> None:
    """After a failure: the staging file goes, if it is still there."""
    if os.path.exists(staging_path):
        os.remove(staging_path)


def publish_staged(staging_path: str, next_name, attempts: int):
    """Links the staging file to the name `next_name()` chooses -- (full path, what to return) -- and removes the staging name. None when
    `attempts` chosen names were all taken first.

    os.rename() is not used: POSIX rename(2) silently replaces an existing destination. os.link() (hard link) refuses an existing name on
    POSIX and Windows (CreateHardLink) alike with FileExistsError, in one atomic call, so a name another writer took between the choice and
    the link is never overwritten: the name is chosen again."""
    for _ in range(attempts):
        full_path, published = next_name()
        try:
            os.link(staging_path, full_path)
        except FileExistsError:
            continue
        try:
            os.remove(staging_path)
        except OSError:
            pass  # publication already succeeded; a leftover staging copy is harmless
        return published
    return None
