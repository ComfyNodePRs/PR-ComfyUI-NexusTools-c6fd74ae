import os
import posixpath
import re
import shutil
import tempfile

import av
import torch
import torchaudio

import folder_paths
from comfy_api.latest import io, ui, Input

from .audio_input import audio_input
from .audio_regions import active_samples, parse_regions, timeline, track_pieces
from .audio_waveform import waveform_peaks
from .checkpoint_files import compact, delete_file, forget_owner, keep_newest, owner_of, queued_inputs
from .file_publish import embed_workflow, publish_staged, remove_staging, staging_file, workflow_metadata

_NODE_NAME = "Save Audio - NexusTools"
CONTINUE_NODE_ID = "NexusTools_InternalSaveAudioContinue"
UI_KEY = "nexustools_save_audio"
# Each root Save Audio's Pause records ("<workflow id>|<node id>" -> preview names): checkpoint_files.keep_newest's rule
_kept: dict[str, list[str]] = {}

_INVALID_CHARS_RE = re.compile(r'[<>:"/\\|?*\x00-\x1f]')
_OPUS_SUPPORTED_RATES = (8000, 12000, 16000, 24000, 48000)
_FORMAT_EXTENSIONS = {"wav": ".wav", "flac": ".flac", "mp3": ".mp3", "opus": ".opus"}
# The rate the file is encoded at: "Source" keeps the AUDIO's own. The returned AUDIO is never resampled.
SAMPLE_RATES = {"Source": None, "44.1 kHz": 44100, "48 kHz": 48000, "96 kHz": 96000}
# The rates each encoder takes, as the PyAV / FFmpeg ComfyUI ships reports them (libmp3lame / libopus audio_rates); None: any.
_FORMAT_RATES = {"wav": None, "flac": None, "mp3": (8000, 11025, 12000, 16000, 22050, 24000, 32000, 44100, 48000), "opus": _OPUS_SUPPORTED_RATES}
# The bitrate MP3 and Opus are encoded at. Default: as they always were (MP3 V0 VBR, Opus 128 kbps); WAV and FLAC are lossless and ignore it.
# Measured with the PyAV / FFmpeg ComfyUI ships: an MP3 bitrate is constant (CBR), an Opus one a VBR target.
AUDIO_QUALITIES = {"Default": None, "96 kbps": 96000, "128 kbps": 128000, "192 kbps": 192000, "256 kbps": 256000, "320 kbps": 320000}
_OPUS_MAX_BITRATE_PER_CHANNEL = 256000  # libopus refuses more (a mono Opus file goes up to 256 kbps)
TIMELINE_MODES = ("full", "trim", "merge")


def _sanitize_component(value: str) -> str:
    """Removes Windows-invalid filename characters and trailing dots/spaces.
    Interior spaces, accents and other Unicode are preserved untouched."""
    value = _INVALID_CHARS_RE.sub("_", value)
    value = value.strip()
    while value and value[-1] in (" ", "."):
        value = value[:-1]
    return value


def _sanitize_delimiter(value: str) -> str:
    # Only strips path-traversal / invalid characters. Unlike prefix/filename,
    # a delimiter's whitespace (e.g. " ") is meaningful and must not be trimmed.
    return _INVALID_CHARS_RE.sub("_", value)


def _validate_audio(audio) -> dict:
    """The AUDIO input (nodes/audio_input.py: any valid AUDIO mapping) as a plain dict, checked for what this node saves."""
    audio = audio_input(_NODE_NAME, audio)
    waveform = audio["waveform"]
    if waveform.shape[0] != 1:
        raise ValueError(
            f"{_NODE_NAME}: this node saves a single audio clip; expected batch size 1, "
            f"got {waveform.shape[0]}."
        )
    if waveform.shape[1] not in (1, 2):
        raise ValueError(
            f"{_NODE_NAME}: only mono or stereo audio is supported in this version, "
            f"got {waveform.shape[1]} channels."
        )
    return audio


def _file_name(prefix: str, filename: str, delimiter: str, digits: int) -> tuple:
    """(subfolder, (prefix, filename, delimiter, digits)) as the file is named, sanitized: the filename's parts before its last `/` or `\\`
    are subfolders of the output folder ("Voices/Audio"; "" for none). A filename empty after it is refused, and so is a folder that is not
    one inside the output folder: a drive, a leading / or \\ (absolute or UNC), an empty, . or .. folder."""
    *folders, leaf = re.split(r"[/\\]", filename)
    sanitized_filename = _sanitize_component(leaf)
    if not sanitized_filename:
        raise ValueError(f"{_NODE_NAME}: filename must not be empty after sanitization (got {filename!r}).")
    subfolder = [_sanitize_component(f) for f in folders]  # . and .. are emptied (trailing dots go)
    if not all(subfolder) or (folders and re.match(r"[A-Za-z]:", folders[0])):
        raise ValueError(f"{_NODE_NAME}: filename {filename!r} must stay inside the output folder: subfolders like Voices/Audio, "
                         "without a drive, a leading / or \\, or an empty, . or .. folder.")
    return "/".join(subfolder), (_sanitize_component(prefix), sanitized_filename, _sanitize_delimiter(delimiter), digits)


def _output_folder(subfolder: str) -> str:
    """The output folder's `subfolder` ("": the output folder itself), made when missing. Refused when it resolves outside the output
    folder (a link inside it to elsewhere); the output folder itself may be a link or a junction: it is checked against its target."""
    root = folder_paths.get_output_directory()
    if subfolder:
        root = os.path.realpath(root)
        folder = os.path.realpath(os.path.join(root, subfolder))
        if not os.path.normcase(folder).startswith(os.path.normcase(os.path.join(root, ""))):
            raise ValueError(f"{_NODE_NAME}: the subfolder {subfolder!r} leads outside the output folder (a link to {folder}). Choose another subfolder.")
        root = folder
    os.makedirs(root, exist_ok=True)
    return root


def _join_parts(parts: list[str], delimiter: str) -> str:
    return delimiter.join(p for p in parts if p != "")


def _prefix_part(prefix: str, filename: str, delimiter: str) -> str:
    return _join_parts([prefix, filename], delimiter)


def _basename_with_counter(prefix: str, filename: str, delimiter: str, counter_str: str) -> str:
    return _join_parts([prefix, filename, counter_str], delimiter)


def _next_available_basename(
    output_dir: str, prefix: str, filename: str, delimiter: str, digits: int, ext: str
) -> tuple[str, str, str]:
    """Scans `output_dir` for existing files matching this exact
    prefix/filename/delimiter/extension combination and returns
    (full_path, basename, filename_with_ext) for the next free counter,
    without filling gaps and never reusing an existing file."""
    os.makedirs(output_dir, exist_ok=True)

    prefix_part = _prefix_part(prefix, filename, delimiter)
    if prefix_part:
        pattern = re.compile(rf"^{re.escape(prefix_part)}{re.escape(delimiter)}(\d+){re.escape(ext)}$", re.IGNORECASE)
    else:
        pattern = re.compile(rf"^(\d+){re.escape(ext)}$", re.IGNORECASE)

    highest = 0
    for entry in os.listdir(output_dir):
        match = pattern.match(entry)
        if match:
            highest = max(highest, int(match.group(1)))

    counter = highest + 1
    while True:
        counter_str = f"{counter:0{digits}d}"
        basename = _basename_with_counter(prefix, filename, delimiter, counter_str)
        filename_with_ext = f"{basename}{ext}"
        full_path = os.path.join(output_dir, filename_with_ext)
        if not os.path.exists(full_path):
            return full_path, basename, filename_with_ext
        counter += 1


def _publish_staged_file(
    staging_path: str,
    output_dir: str,
    prefix: str,
    filename: str,
    delimiter: str,
    digits: int,
    ext: str,
    workflow: str | None = None,
    max_attempts: int = 100,
) -> tuple[str, str]:
    """Atomically publishes an already-encoded staging file onto the next
    available counter name, without ever overwriting an existing file
    (file_publish.publish_staged: a hard link, never a rename). If another
    process (e.g. a second ComfyUI instance writing to the same output
    directory) claims the chosen name first, the counter is rescanned from
    scratch and publication is retried.

    Returns (basename, filename_with_ext) of the file actually published. `workflow` (JSON, workflow_metadata) goes into the file's
    metadata first (file_publish.embed_workflow; a WAV file too, in its own chunk).
    """
    embed_workflow(staging_path, ext[1:], workflow)

    def next_name():
        full_path, basename, filename_with_ext = _next_available_basename(
            output_dir, prefix, filename, delimiter, digits, ext
        )
        return full_path, (basename, filename_with_ext)

    published = publish_staged(staging_path, next_name, max_attempts)
    if published is None:
        raise RuntimeError(f"could not publish file after {max_attempts} attempts due to concurrent writers")
    return published


def _resolve_opus_sample_rate(sample_rate: int) -> int:
    # Mirrors ComfyUI's own AudioSaveHelper: Opus only supports a fixed set of
    # rates. Rates above 48kHz are capped to 48kHz; anything else steps up to
    # the next supported rate (never down), falling back to 48kHz if none is
    # higher.
    if sample_rate > 48000:
        return 48000
    if sample_rate in _OPUS_SUPPORTED_RATES:
        return sample_rate
    for rate in sorted(_OPUS_SUPPORTED_RATES):
        if rate > sample_rate:
            return rate
    return 48000


def _encode_audio(staging_path: str, waveform: torch.Tensor, sample_rate: int, format: str, bit_rate: int | None = None) -> int:
    """Encodes a [channels, samples] float32 waveform to `staging_path`; `bit_rate` (MP3 / Opus): None encodes as they always did.
    Returns the sample rate actually used (may differ from the source for Opus)."""
    channels = waveform.shape[0]
    layout = "mono" if channels == 1 else "stereo"
    output_sample_rate = sample_rate

    if format == "opus":
        output_sample_rate = _resolve_opus_sample_rate(sample_rate)
        if output_sample_rate != sample_rate:
            waveform = torchaudio.functional.resample(waveform, sample_rate, output_sample_rate)

    container = av.open(staging_path, mode="w", format=format)
    try:
        if format == "wav":
            stream = container.add_stream("pcm_f32le", rate=output_sample_rate, layout=layout)
        elif format == "flac":
            stream = container.add_stream("flac", rate=output_sample_rate, layout=layout)
        elif format == "mp3":
            stream = container.add_stream("libmp3lame", rate=output_sample_rate, layout=layout)
            if bit_rate is None:
                stream.codec_context.qscale = 1  # V0, matches AudioSaveHelper's default
            else:
                stream.bit_rate = bit_rate
        elif format == "opus":
            stream = container.add_stream("libopus", rate=output_sample_rate, layout=layout)
            stream.bit_rate = bit_rate or 128000  # 128000: matches AudioSaveHelper's default
        else:
            raise ValueError(f"Unsupported audio format: {format!r}")

        frame = av.AudioFrame.from_ndarray(
            waveform.detach().cpu().movedim(0, 1).reshape(1, -1).float().contiguous().numpy(),
            format="flt",
            layout=layout,
        )
        frame.sample_rate = output_sample_rate
        frame.pts = 0
        container.mux(stream.encode(frame))
        container.mux(stream.encode(None))
    finally:
        container.close()

    return output_sample_rate


def _file_sample_rate(source_rate: int, sample_rate: str, format: str) -> int:
    """The rate the file is encoded at. Source keeps the AUDIO's rate (an Opus file steps it to the next rate Opus takes, as it always
    did); a rate the format cannot hold is refused, never changed to another."""
    if sample_rate not in SAMPLE_RATES:
        raise ValueError(f"{_NODE_NAME}: unknown sample rate {sample_rate!r}. Choose {', '.join(SAMPLE_RATES)}.")
    rate = SAMPLE_RATES[sample_rate]
    if rate is None and format == "opus":
        return _resolve_opus_sample_rate(source_rate)
    allowed = _FORMAT_RATES[format]
    if allowed is None or (rate or source_rate) in allowed:
        return rate or source_rate
    choices = [label for label, r in SAMPLE_RATES.items() if r in allowed]
    what = f"the source's {source_rate} Hz" if rate is None else sample_rate
    raise ValueError(f"{_NODE_NAME}: an {format.upper()} file cannot be {what}. Choose {' or '.join(choices)} as Sample Rate, or another format.")


def _bit_rate(audio_quality: str, format: str, channels: int) -> int | None:
    """The bitrate the file is encoded at (None: the format's own -- MP3 V0, Opus 128 kbps, WAV / FLAC lossless). A bitrate the encoder
    cannot take is refused, never changed to another."""
    if audio_quality not in AUDIO_QUALITIES:
        raise ValueError(f"{_NODE_NAME}: unknown audio quality {audio_quality!r}. Choose {', '.join(AUDIO_QUALITIES)}.")
    if format not in ("mp3", "opus"):
        return None
    bit_rate = AUDIO_QUALITIES[audio_quality]
    if format == "opus" and bit_rate is not None and bit_rate > _OPUS_MAX_BITRATE_PER_CHANNEL * channels:
        raise ValueError(f"{_NODE_NAME}: a mono Opus file goes up to 256 kbps, not {audio_quality}. Choose a lower Audio Quality, or another format.")
    return bit_rate


def _ui(filename_with_ext: str, subfolder: str, folder_type, meta: dict) -> dict:
    # "audio": ComfyUI's own result for the file; UI_KEY: what web/nexustools_save_audio.js draws -- the peaks of the AUDIO received (not
    # of the encoded file: MP3 / Opus are lossy), bounded whatever its duration
    return {"audio": [ui.SavedResult(filename_with_ext, subfolder, folder_type)], UI_KEY: [meta]}


def _continue_record_path(filename_with_ext: str) -> str:
    """What a Pause leaves beside its preview for its Continue (hidden, in the temp folder ComfyUI clears at startup)."""
    return os.path.join(folder_paths.get_temp_directory(), f".{filename_with_ext}.nexustools_continue.pt")


def _queued_records() -> set[str]:
    return {i.get("preview_filename") for i in queued_inputs(CONTINUE_NODE_ID)}


def _keep(owner: str | None, preview: str | None):
    keep_newest(_kept, owner, preview, lambda name: delete_file(_continue_record_path(name)), _queued_records())


def forget(owner: str):
    """A deleted Save Audio's records (results_api.py): its previews stay (the temp folder's rule), never a saved file."""
    forget_owner(_kept, owner, lambda name: delete_file(_continue_record_path(name)), _queued_records())


def _plan(canonical: dict, regions: list, timeline_mode: str) -> tuple:
    """The source samples a file holds (active, then kept end to end): two equal plans of one source make the same file."""
    return active_samples(canonical, regions), track_pieces(canonical, regions, timeline_mode, _NODE_NAME)


def _save_file(waveform: torch.Tensor, source_rate: int, file_rate: int, format: str, bit_rate: int | None, folder: str, name: tuple,
               workflow: str | None = None) -> str:
    """Encodes a [channels, samples] waveform once and publishes it in `folder` under `name` (prefix, filename, delimiter, digits) and the
    next free counter, `workflow` in its metadata; returns the file name."""
    # the one resample, for the file only (_encode_audio leaves a rate its encoder takes as it is)
    encoded = waveform if file_rate == source_rate else torchaudio.functional.resample(waveform, source_rate, file_rate)
    ext = _FORMAT_EXTENSIONS[format]
    os.makedirs(folder, exist_ok=True)

    # Stage to a uniquely-named temp file first (mkstemp is exclusive/atomic
    # at creation, so two concurrent instances can never collide on the
    # staging name either); the final counter name is only decided once
    # encoding has actually succeeded.
    staging_path = staging_file(folder, ".nexustools_audio_", ext)
    try:
        _encode_audio(staging_path, encoded, file_rate, format, bit_rate)
        if not os.path.exists(staging_path) or os.path.getsize(staging_path) == 0:
            raise RuntimeError("encoder produced no output")
        _basename, filename_with_ext = _publish_staged_file(staging_path, folder, *name, ext, workflow)
    except ValueError as e:  # Embed Workflow refused (file_publish.embed_workflow): said as it is, nothing saved
        remove_staging(staging_path)
        raise ValueError(f"{_NODE_NAME}: {e}") from e
    except Exception as e:
        remove_staging(staging_path)
        raise RuntimeError(f"{_NODE_NAME}: failed to encode/write audio ({format}): {e}") from e
    return filename_with_ext


def _source_preview(waveform: torch.Tensor, sample_rate: int) -> str:
    """The received AUDIO, uncut, as a FLAC in the temp folder (ComfyUI clears it at startup) for the node's player to put the regions on;
    returns its file name."""
    temp = folder_paths.get_temp_directory()
    os.makedirs(temp, exist_ok=True)
    fd, path = tempfile.mkstemp(prefix="nexustools_save_audio_source_", suffix=".flac", dir=temp)
    os.close(fd)
    try:
        _encode_audio(path, waveform.float(), sample_rate, "flac")
    except BaseException:  # this call's own file, half written: removed, and the error (an interrupt included) goes on as it was
        os.remove(path)
        raise
    return os.path.basename(path)


def _meta(waveform: torch.Tensor, source_rate: int, file_rate: int) -> dict:
    return {"peaks": waveform_peaks(waveform), "channels": waveform.shape[0], "sample_rate": source_rate, "duration": waveform.shape[-1] / source_rate,
            "file_sample_rate": file_rate}


def _regions_inputs() -> list:
    # optional, after the older inputs: a workflow saved before them keeps its values in place and saves whole
    return [
        io.String.Input("regions", default="[]", socketless=True, optional=True,
                        tooltip="The regions (JSON, seconds) on the received audio. None: the audio is saved whole."),
        io.Combo.Input("timeline_mode", options=list(TIMELINE_MODES), default="full", socketless=True, optional=True,
                       tooltip="FULL: the received timeline, silence outside the regions. TRIM: first region start to last region end, gaps kept. MERGE: the regions end to end."),
    ]


def _embed_input():
    # set in the node's settings panel; optional and last: a workflow saved before it embeds the workflow, the default
    return io.Boolean.Input("embed_workflow", display_name="Embed Workflow", default=True, optional=True, socketless=True,
                            tooltip="On: the workflow is saved in the file's metadata -- open the file in ComfyUI to get it back. Off: the file holds no workflow.")


class SaveAudioNexusTools(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id="NexusTools_SaveAudio",
            display_name="Save Audio - NexusTools",
            category="NexusTools/Audio",
            description="Saves a single mono/stereo audio clip to the ComfyUI output directory with a configurable, gap-avoiding counter filename.",
            inputs=[
                io.Audio.Input("audio", tooltip="The audio to save. Batch size must be 1; mono or stereo only."),
                io.String.Input("prefix", default="", tooltip="Optional filename prefix. May be a manual value or a STRING connection (e.g. Save Video - NexusTools' Filename output)."),
                io.String.Input("delimiter", default="_", tooltip="Separator between filename components. May be empty."),
                io.Int.Input("digits", default=3, min=1, max=8, tooltip="Minimum zero-padded width of the counter. The counter is never truncated below its actual length."),
                io.String.Input("filename", default="Audio", tooltip="The filename component. May not be empty after sanitization. Folders before it (Voices/Audio, / or \\) are subfolders of the output folder, made when missing."),
                io.Combo.Input("format", options=["wav", "flac", "mp3", "opus"], default="wav"),
                io.Combo.Input("sample_rate", display_name="Sample Rate", options=list(SAMPLE_RATES), default="Source", optional=True,
                               tooltip="The sample rate of the file. Source: the audio's own. MP3 goes up to 48 kHz; Opus is 48 kHz. The audio output keeps its own rate."),
                io.Combo.Input("gate", options=["pass", "pause"], default="pass", optional=True, socketless=True,
                               tooltip="Pass: saved at once. Pause: a preview to listen to; the workflow waits for its Save."),
                io.Combo.Input("audio_quality", display_name="Audio Quality", options=list(AUDIO_QUALITIES), default="Default", optional=True,
                               tooltip="The bitrate of an MP3 or Opus file. Default: MP3 V0 (variable), Opus 128 kbps. WAV and FLAC are lossless and ignore it."),
                *_regions_inputs(),
                _embed_input(),
            ],
            outputs=[
                io.Audio.Output(display_name="audio"),
            ],
            hidden=[io.Hidden.unique_id, io.Hidden.extra_pnginfo],
            is_output_node=True,
            not_idempotent=True,
        )

    @classmethod
    def fingerprint_inputs(cls, **kwargs):
        # Always re-execute on every Queue Prompt submission, even with
        # byte-identical inputs. See Save Video - NexusTools for the same
        # proven mechanism and why not_idempotent alone is insufficient.
        return float("NaN")

    @classmethod
    def execute(
        cls,
        audio: Input.Audio,
        prefix: str,
        delimiter: str,
        digits: int,
        filename: str,
        format: str,
        sample_rate: str = "Source",
        gate: str = "pass",
        audio_quality: str = "Default",
        regions: str = "[]",
        timeline_mode: str = "full",
        embed_workflow: bool = True,
    ) -> io.NodeOutput:
        canonical = _validate_audio(audio)
        regions = parse_regions(regions, _NODE_NAME)

        subfolder, name = _file_name(prefix, filename, delimiter, digits)
        if gate not in ("pass", "pause"):
            raise ValueError(f"{_NODE_NAME}: gate must be pass or pause, got {gate!r}.")

        # the regions cut the received AUDIO first, at its own rate: the file is that cut, encoded once; no region saves it whole
        out = timeline(audio, canonical, regions, timeline_mode, _NODE_NAME)
        received = canonical["waveform"][0]
        waveform = received if out is audio else out["waveform"][0]
        source_rate = canonical["sample_rate"]
        file_rate = _file_sample_rate(source_rate, sample_rate, format)
        bit_rate = _bit_rate(audio_quality, format, waveform.shape[0])
        paused = gate == "pause"
        # Pause: the file is a preview in the temp folder itself until its Save (Continue) publishes it to the output folder's subfolder
        folder = folder_paths.get_temp_directory() if paused else _output_folder(subfolder)

        # what the node draws and plays: the received AUDIO, uncut -- the file itself when it holds all of it (a Pass without region: as
        # before the regions), else "source", a FLAC of it in the temp folder (a Pause's preview may be cut at its Save); written first, so
        # a file is never saved without it
        meta = _meta(received, source_rate, file_rate)
        if regions:
            meta["source"] = _source_preview(received, source_rate)

        try:
            # a preview never holds the workflow: its Save embeds the one it is queued with
            filename_with_ext = _save_file(waveform, source_rate, file_rate, format, bit_rate, folder, name, None if paused else workflow_metadata(cls.hidden, embed_workflow))
        except BaseException:
            if regions:  # this run's source FLAC, never shown without its file
                os.remove(os.path.join(folder_paths.get_temp_directory(), meta["source"]))
            raise
        if paused:
            meta.setdefault("source", filename_with_ext)
        if paused:
            # the received AUDIO uncut, how it was encoded and the regions the preview holds: its Continue saves the cut asked for then
            torch.save({
                "version": 1, "prefix": name[0], "filename": posixpath.join(subfolder, name[1]), "delimiter": name[2], "digits": digits,
                "ext": _FORMAT_EXTENSIONS[format], "size": os.path.getsize(os.path.join(folder, filename_with_ext)), "meta": meta,
                "audio": {"waveform": compact(canonical["waveform"]), "sample_rate": source_rate},
                "format": format, "file_rate": file_rate, "bit_rate": bit_rate, "regions": regions, "timeline_mode": timeline_mode,
            }, _continue_record_path(filename_with_ext))
        _keep(owner_of(cls.hidden), filename_with_ext if paused else None)

        # Without a region, the original, untouched AUDIO goes on (the resampling for the file only affected a local copy); with regions,
        # their cut -- the samples of the file, at the AUDIO's own rate.
        return io.NodeOutput(out, ui=_ui(filename_with_ext, "" if paused else subfolder, io.FolderType.temp if paused else io.FolderType.output, meta))


class SaveAudioContinueNexusTools(io.ComfyNode):
    """Save Audio's Continue (web/nexustools_save_audio.js queues it in place of the paused node, with the regions, mode and naming the node
    has then): the received AUDIO cut by them is saved to the output folder under that name and the next free counter, once (a naming value
    not given -- linked, or an older Save -- is the paused run's):
    its record goes with that save. When that cut holds the very samples of the preview, the preview is saved as it is -- its exact bytes,
    no second encode; otherwise the cut is encoded once from the received (uncut) AUDIO, as the paused run would have. Its AUDIO output is
    that cut (the received AUDIO without a region)."""

    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id=CONTINUE_NODE_ID,
            display_name="NexusTools Internal Save Audio Continue",
            category="NexusTools/Internal",
            description="Internal node used by NexusTools inside execution prompts only (never place it in a workflow). Saves a paused Save Audio preview.",
            is_dev_only=True,
            inputs=[
                io.String.Input("preview_filename", tooltip="The preview file in the temp folder."), *_regions_inputs(),
                io.String.Input("prefix", optional=True), io.String.Input("delimiter", optional=True),
                io.Int.Input("digits", min=1, max=8, optional=True), io.String.Input("filename", optional=True), _embed_input(),
            ],
            outputs=[io.Audio.Output(display_name="audio")],
            hidden=[io.Hidden.extra_pnginfo],
            is_output_node=True,
            not_idempotent=True,
        )

    @classmethod
    def fingerprint_inputs(cls, **kwargs):
        return float("NaN")

    @classmethod
    def execute(cls, preview_filename: str, regions: str = "[]", timeline_mode: str = "full", prefix: str | None = None, delimiter: str | None = None,
                digits: int | None = None, filename: str | None = None, embed_workflow: bool = True) -> io.NodeOutput:
        preview = os.path.join(folder_paths.get_temp_directory(), preview_filename)
        record_path = _continue_record_path(preview_filename)
        if os.path.basename(preview_filename) != preview_filename or not os.path.isfile(preview) or not os.path.isfile(record_path):
            raise ValueError(f"{_NODE_NAME}: the preview {preview_filename} is already saved or no longer available (ComfyUI clears its temp folder "
                             "when it restarts). Run the workflow again.")
        record = torch.load(record_path, map_location="cpu", weights_only=True)
        if not isinstance(record, dict) or record.get("version") != 1:
            raise ValueError(f"{_NODE_NAME}: the preview {preview_filename} was made by another version of NexusTools. Run the workflow again.")
        if os.path.getsize(preview) != record["size"]:
            raise ValueError(f"{_NODE_NAME}: the preview {preview_filename} changed since it was made. Run the workflow again.")

        regions = parse_regions(regions, _NODE_NAME)
        source = record["audio"]
        out = timeline(source, source, regions, timeline_mode, _NODE_NAME)
        # a record made before the regions holds a preview without one
        preview_plan = _plan(source, record.get("regions", []), record.get("timeline_mode", "full"))
        asked = {"prefix": prefix, "filename": filename, "delimiter": delimiter, "digits": digits}
        subfolder, name = _file_name(**{k: record[k] if v is None else v for k, v in asked.items()})
        output_dir = _output_folder(subfolder)
        workflow = workflow_metadata(cls.hidden, embed_workflow)  # the workflow this Save is queued with: the graph at its click
        if _plan(source, regions, timeline_mode) == preview_plan:
            staging_path = staging_file(output_dir, ".nexustools_audio_", record["ext"])
            try:
                shutil.copyfile(preview, staging_path)
                _basename, filename_with_ext = _publish_staged_file(staging_path, output_dir, *name, record["ext"], workflow)
            except Exception as e:
                remove_staging(staging_path)
                raise RuntimeError(f"{_NODE_NAME}: could not save the preview {preview_filename} to the output folder: {e}") from e
        else:
            if "format" not in record:
                raise ValueError(f"{_NODE_NAME}: the preview {preview_filename} was made by an older NexusTools, without regions: it can only be "
                                 "saved without them. Run the workflow again.")
            filename_with_ext = _save_file(out["waveform"][0], source["sample_rate"], record["file_rate"], record["format"], record["bit_rate"], output_dir, name, workflow)
        os.remove(record_path)  # saved: a second Continue of this preview is refused
        # what the paused run drew and played: the received AUDIO (its preview, or its FLAC, stays in the temp folder)
        return io.NodeOutput(out, ui=_ui(filename_with_ext, subfolder, io.FolderType.output, record["meta"]))
