"""SortFormer v2.1 ONNX diarization backend.

Adapted from a standalone SortFormer v2.1 ONNX test (this project's own prior
work, validated experimentally against the diar_streaming_sortformer_4spk-v2.1
export) to run against an already-decoded ComfyUI AUDIO waveform instead of a
file path. The feature extraction, streaming chunk/spkcache/fifo state
machine and CallHome-preset binarization are ported faithfully from that
validated implementation; only I/O (torch tensor in, DiarizationResult out)
is new.

No NeMo, no huggingface_hub, no downloads. Requires onnxruntime (any build:
onnxruntime, onnxruntime-gpu, onnxruntime-openvino, ...), numpy and
torch/torchaudio. onnxruntime is NOT part of ComfyUI's own requirements, so it is
imported lazily (inside the backend constructor, see _import_onnxruntime): a
missing onnxruntime must only make THIS backend unusable with one clear error,
never stop the whole NexusTools extension from loading.
"""

import importlib.metadata
import logging
import math
from typing import TYPE_CHECKING, Optional

import numpy as np
import torch
import torchaudio.functional as taf

from .diarization_common import DiarizationResult, Segment, progress_bar

if TYPE_CHECKING:  # annotations only -- never imported at runtime here
    import onnxruntime as ort

_NODE_NAME = "SortFormer v2.1 backend"

# --- audio / feature constants (must match the ONNX export's training config) ---
SAMPLE_RATE = 16000
N_FFT = 512
WIN_LENGTH = 400
HOP_LENGTH = 160
N_MELS = 128
PREEMPH = 0.97
LOG_ZERO_GUARD = 2.0**-24

# --- SortFormer streaming constants ---
SUBSAMPLING = 8
EMB_DIM = 512
NUM_SPEAKER_SLOTS = 4  # fixed by the model architecture; not a real speaker count
FRAME_DURATION = 0.08

DEFAULT_CHUNK_LEN = 124
DEFAULT_FIFO_LEN = 124
DEFAULT_SPKCACHE_LEN = 188
DEFAULT_RIGHT_CONTEXT = 1

# Cache-compression constants (parakeet-rs / NeMo streaming logic).
SPKCACHE_SIL_FRAMES_PER_SPK = 3
PRED_SCORE_THRESHOLD = 0.25
STRONG_BOOST_RATE = 0.75
WEAK_BOOST_RATE = 1.5
MIN_POS_SCORES_RATE = 0.5
SIL_THRESHOLD = 0.2
MAX_INDEX = 99999

REQUIRED_INPUTS = {"chunk", "chunk_lengths", "spkcache", "spkcache_lengths", "fifo", "fifo_lengths"}
REQUIRED_OUTPUTS = {"spkcache_fifo_chunk_preds", "chunk_pre_encode_embs", "chunk_pre_encode_lengths"}

# Fixed post-processing preset (CallHome onset/offset/padding). Not exposed
# as widgets: V1 keeps no backend-specific tuning knobs beyond the two
# explicitly requested (min_duration_on_ms). No median
# filter: an 11-frame fixed median filter was found experimentally to
# suppress short genuine utterances (e.g. a short final "heu non") and has
# been removed rather than replaced with another hidden smoothing step.
_BINARIZE_CFG = {
    "onset": 0.641,
    "offset": 0.561,
    "pad_onset": 0.229,
    "pad_offset": 0.079,
    "min_duration_off": 0.296,
}


# --- mel filterbank (Slaney scale, matching librosa/parakeet-rs) -------------

_F_SP = 200.0 / 3.0
_MIN_LOG_HZ = 1000.0
_MIN_LOG_MEL = _MIN_LOG_HZ / _F_SP
_LOG_STEP = 0.06875177742094912


def _hz_to_mel_slaney(hz):
    hz = np.asarray(hz, dtype=np.float64)
    return np.where(
        hz < _MIN_LOG_HZ,
        hz / _F_SP,
        _MIN_LOG_MEL + np.log(np.maximum(hz, _MIN_LOG_HZ) / _MIN_LOG_HZ) / _LOG_STEP,
    )


def _mel_to_hz_slaney(mel):
    mel = np.asarray(mel, dtype=np.float64)
    return np.where(
        mel < _MIN_LOG_MEL,
        mel * _F_SP,
        _MIN_LOG_HZ * np.exp((mel - _MIN_LOG_MEL) * _LOG_STEP),
    )


def _create_mel_filterbank() -> np.ndarray:
    freq_bins = N_FFT // 2 + 1
    fmax = SAMPLE_RATE / 2.0

    mel_min = float(_hz_to_mel_slaney(0.0))
    mel_max = float(_hz_to_mel_slaney(fmax))
    mel_grid = np.linspace(mel_min, mel_max, N_MELS + 2, dtype=np.float64)
    mel_points = _mel_to_hz_slaney(mel_grid)

    fft_freqs = np.arange(freq_bins, dtype=np.float64) * SAMPLE_RATE / N_FFT
    fdiff = np.diff(mel_points)

    fb = np.zeros((N_MELS, freq_bins), dtype=np.float32)
    for i in range(N_MELS):
        lower = (fft_freqs - mel_points[i]) / fdiff[i]
        upper = (mel_points[i + 2] - fft_freqs) / fdiff[i + 1]
        fb[i] = np.maximum(0.0, np.minimum(lower, upper)).astype(np.float32)

    enorm = 2.0 / (mel_points[2:] - mel_points[:-2])
    fb *= enorm[:, None].astype(np.float32)
    return fb


_MEL_BASIS = _create_mel_filterbank()


def _apply_preemphasis(audio: np.ndarray, coef: float = PREEMPH) -> np.ndarray:
    if audio.size == 0:
        return audio.copy()
    out = np.empty_like(audio, dtype=np.float32)
    out[0] = audio[0]
    out[1:] = audio[1:] - coef * audio[:-1]
    return out


def _extract_mel_features(audio: np.ndarray) -> np.ndarray:
    """preemphasis 0.97 -> periodic Hann(400) centered in FFT 512 -> power
    spectrum -> 128 Slaney mels -> ln(x + 2^-24). Returns [1, T, 128]."""
    x = _apply_preemphasis(audio)

    n = np.arange(WIN_LENGTH, dtype=np.float32)
    hann = 0.5 - 0.5 * np.cos(2.0 * np.pi * n / WIN_LENGTH)
    fft_window = np.zeros(N_FFT, dtype=np.float32)
    win_offset = (N_FFT - WIN_LENGTH) // 2
    fft_window[win_offset : win_offset + WIN_LENGTH] = hann

    pad = N_FFT // 2
    padded = np.pad(x, (pad, pad), mode="constant")

    num_frames = (len(padded) - N_FFT) // HOP_LENGTH + 1
    if num_frames <= 0:
        return np.zeros((1, 0, N_MELS), dtype=np.float32)

    frames = np.lib.stride_tricks.sliding_window_view(padded, N_FFT)[::HOP_LENGTH]
    frames = frames[:num_frames].astype(np.float32, copy=False)
    windowed = frames * fft_window[None, :]

    spectrum = np.fft.rfft(windowed, n=N_FFT, axis=1)
    power = (spectrum.real * spectrum.real + spectrum.imag * spectrum.imag).astype(np.float32)

    mel = power @ _MEL_BASIS.T
    log_mel = np.log(mel + np.float32(LOG_ZERO_GUARD)).astype(np.float32)
    return np.ascontiguousarray(log_mel[None, :, :], dtype=np.float32)


def _binarize(preds: np.ndarray, n_audio_samples: int, min_duration_on_samples: int) -> list[dict]:
    """Per-slot onset/offset thresholding with padding and gap-merging.
    Returns raw segments keyed by fixed model speaker SLOT (0-3, not yet
    normalized to first-appearance order).

    min_duration_on_samples: minimum accepted active-segment length, in
    samples. 0 disables the check entirely (every detected segment is kept
    regardless of length)."""
    cfg = _BINARIZE_CFG
    segments: list[dict] = []

    pad_onset_samples = int(cfg["pad_onset"] * SAMPLE_RATE)
    pad_offset_samples = int(cfg["pad_offset"] * SAMPLE_RATE)
    min_on_samples = min_duration_on_samples
    min_off_samples = int(cfg["min_duration_off"] * SAMPLE_RATE)
    samples_per_frame = int(FRAME_DURATION * SAMPLE_RATE)

    for spk in range(NUM_SPEAKER_SLOTS):
        in_seg = False
        seg_start = 0
        tmp: list[dict] = []

        for t in range(preds.shape[0]):
            p = float(preds[t, spk])
            if p >= cfg["onset"] and not in_seg:
                in_seg = True
                seg_start = t
            elif p < cfg["offset"] and in_seg:
                in_seg = False
                start = max(0, seg_start * samples_per_frame - pad_onset_samples)
                end = t * samples_per_frame + pad_offset_samples
                if end - start >= min_on_samples:
                    tmp.append({"start_sample": start, "end_sample": end, "raw_start": seg_start * samples_per_frame, "raw_end": t * samples_per_frame, "slot": spk})

        if in_seg:
            start = max(0, seg_start * samples_per_frame - pad_onset_samples)
            end = preds.shape[0] * samples_per_frame + pad_offset_samples
            if end - start >= min_on_samples:
                tmp.append({"start_sample": start, "end_sample": end, "raw_start": seg_start * samples_per_frame, "raw_end": preds.shape[0] * samples_per_frame, "slot": spk})

        if len(tmp) > 1:
            merged = [tmp[0]]
            for seg in tmp[1:]:
                last = merged[-1]
                gap = max(0, seg["start_sample"] - last["end_sample"])
                if gap < min_off_samples:
                    last["end_sample"] = seg["end_sample"]
                    last["raw_end"] = seg["raw_end"]
                else:
                    merged.append(seg)
            tmp = merged

        for seg in tmp:
            seg["end_sample"] = min(seg["end_sample"], n_audio_samples)
            seg["raw_end"] = min(seg["raw_end"], seg["end_sample"])
            if seg["end_sample"] > seg["start_sample"]:
                segments.append(seg)

    segments.sort(key=lambda s: (s["start_sample"], s["slot"]))
    return segments


def _remove_handoff_padding(segments: list[dict]) -> None:
    """The CallHome padding (pad_onset before a speaker's first active frame, pad_offset after its last) is tuned
    for scoring, and at every change of speaker it makes the two speakers overlap artificially: 229 + 79 = 308 ms
    when the model itself sees no gap, which renders the other speaker into both lanes. Where one speaker's padded
    end runs into another speaker's padded start (start_1 < start_2 < end_1 < end_2), in place:
    - the outgoing speaker ends on its last active frame;
    - the incoming speaker starts on its first active frame when the model has the two meet or overlap (an overlap
      the model predicts is kept exactly), and where the outgoing speaker's frames end when the model sees a gap:
      the model detects onsets late (hence the large onset padding), so a gap left empty would drop the incoming
      speaker's first words from every lane.
    Padding next to silence, and a segment contained in another speaker's, are left as they are."""
    outgoing_end: dict[int, int] = {}  # id(incoming segment) -> latest last frame of a speaker handing over to it
    incoming = {}
    ends = []
    for x in segments:
        for y in segments:
            if x["slot"] != y["slot"] and x["start_sample"] < y["start_sample"] < x["end_sample"] < y["end_sample"]:
                ends.append(x)
                incoming[id(y)] = y
                outgoing_end[id(y)] = max(outgoing_end.get(id(y), 0), x["raw_end"])
    for seg in ends:
        seg["end_sample"] = seg["raw_end"]
    for key, seg in incoming.items():
        start = min(seg["raw_start"], max(seg["start_sample"], outgoing_end[key]))
        seg["start_sample"] = min(start, seg["end_sample"] - 1)  # an onset in the clip's last partial frame keeps one sample


class _StreamingSession:
    """The chunk/spkcache/fifo streaming state machine required by this ONNX
    export's contract. Ported faithfully from the validated standalone test."""

    def __init__(self, session: "ort.InferenceSession", chunk_len: int, fifo_limit: int, spkcache_limit: int, right_context: int):
        self.session = session
        self.chunk_len = chunk_len
        self.fifo_limit = fifo_limit
        self.spkcache_limit = spkcache_limit
        self.right_context = right_context
        self.output_names = [x.name for x in session.get_outputs()]
        self.reset()

    def reset(self):
        self.spkcache = np.zeros((1, 0, EMB_DIM), dtype=np.float32)
        self.spkcache_preds: Optional[np.ndarray] = None
        self.fifo = np.zeros((1, 0, EMB_DIM), dtype=np.float32)
        self.fifo_preds = np.zeros((1, 0, NUM_SPEAKER_SLOTS), dtype=np.float32)
        self.mean_sil_emb = np.zeros((1, EMB_DIM), dtype=np.float32)
        self.n_sil_frames = 0

    @staticmethod
    def _concat_axis1(a: np.ndarray, b: np.ndarray) -> np.ndarray:
        if a.shape[1] == 0:
            return b.copy()
        if b.shape[1] == 0:
            return a.copy()
        return np.concatenate([a, b], axis=1)

    def _update_silence_profile(self, embs: np.ndarray, preds: np.ndarray):
        p = preds[0]
        for t in range(p.shape[0]):
            if float(p[t].sum()) < SIL_THRESHOLD:
                emb = embs[0, t]
                old_n = self.n_sil_frames
                self.n_sil_frames += 1
                if old_n == 0:
                    self.mean_sil_emb[0] = emb
                else:
                    self.mean_sil_emb[0] = (self.mean_sil_emb[0] * old_n + emb) / self.n_sil_frames

    @staticmethod
    def _get_log_pred_scores(preds: np.ndarray) -> np.ndarray:
        p = np.maximum(preds, PRED_SCORE_THRESHOLD)
        log_p = np.log(p)
        log_1_p = np.log(np.maximum(1.0 - p, PRED_SCORE_THRESHOLD))
        log_1_sum = log_1_p.sum(axis=1, keepdims=True)
        return log_p - log_1_p + log_1_sum - math.log(0.5)

    @staticmethod
    def _disable_low_scores(preds: np.ndarray, scores: np.ndarray, min_pos: int) -> np.ndarray:
        out = scores.copy()
        pos_count = (out > 0.0).sum(axis=0)
        for t in range(preds.shape[0]):
            for s in range(NUM_SPEAKER_SLOTS):
                if preds[t, s] <= 0.5:
                    out[t, s] = -np.inf
                elif out[t, s] <= 0.0 and pos_count[s] >= min_pos:
                    out[t, s] = -np.inf
        return out

    @staticmethod
    def _boost_topk_scores(scores: np.ndarray, n_boost: int, scale_factor: float) -> np.ndarray:
        out = scores.copy()
        if n_boost <= 0:
            return out
        for s in range(NUM_SPEAKER_SLOTS):
            order = np.argsort(out[:, s])[::-1][:n_boost]
            for t in order:
                if np.isfinite(out[t, s]):
                    out[t, s] -= scale_factor * math.log(0.5)
        return out

    def _compress_spkcache(self):
        if self.spkcache_preds is None:
            return

        n_frames = self.spkcache.shape[1]
        per_spk = self.spkcache_limit // NUM_SPEAKER_SLOTS
        if per_spk <= SPKCACHE_SIL_FRAMES_PER_SPK:
            self.spkcache = self.spkcache[:, : self.spkcache_limit, :].copy()
            self.spkcache_preds = self.spkcache_preds[:, : self.spkcache_limit, :].copy()
            return

        usable = per_spk - SPKCACHE_SIL_FRAMES_PER_SPK
        strong = int(usable * STRONG_BOOST_RATE)
        weak = int(usable * WEAK_BOOST_RATE)
        min_pos = int(usable * MIN_POS_SCORES_RATE)

        preds2 = self.spkcache_preds[0]
        scores = self._get_log_pred_scores(preds2)
        scores = self._disable_low_scores(preds2, scores, min_pos)
        scores = self._boost_topk_scores(scores, strong, 2.0)
        scores = self._boost_topk_scores(scores, weak, 1.0)

        if SPKCACHE_SIL_FRAMES_PER_SPK > 0:
            pad = np.full((SPKCACHE_SIL_FRAMES_PER_SPK, NUM_SPEAKER_SLOTS), np.inf, dtype=np.float32)
            scores = np.concatenate([scores, pad], axis=0)

        n_score_frames = scores.shape[0]
        flat = []
        for s in range(NUM_SPEAKER_SLOTS):
            for t in range(n_score_frames):
                flat.append((float(scores[t, s]), s * n_score_frames + t))
        flat.sort(key=lambda x: x[0], reverse=True)

        top = []
        for score, idx in flat[: self.spkcache_limit]:
            top.append(MAX_INDEX if score == -np.inf else idx)
        top.sort()

        new_embs = np.zeros((1, self.spkcache_limit, EMB_DIM), dtype=np.float32)
        new_preds = np.zeros((1, self.spkcache_limit, NUM_SPEAKER_SLOTS), dtype=np.float32)

        for i, flat_idx in enumerate(top):
            if flat_idx == MAX_INDEX:
                new_embs[0, i] = self.mean_sil_emb[0]
                continue
            frame_idx = flat_idx % n_score_frames
            if frame_idx >= n_frames:
                new_embs[0, i] = self.mean_sil_emb[0]
                continue
            new_embs[0, i] = self.spkcache[0, frame_idx]
            new_preds[0, i] = self.spkcache_preds[0, frame_idx]

        self.spkcache = new_embs
        self.spkcache_preds = new_preds

    def _streaming_update(self, chunk_feat: np.ndarray, current_len: int) -> np.ndarray:
        spkcache_len = self.spkcache.shape[1]
        fifo_len = self.fifo.shape[1]

        feeds = {
            "chunk": np.ascontiguousarray(chunk_feat, dtype=np.float32),
            "chunk_lengths": np.asarray([current_len], dtype=np.int64),
            "spkcache": np.ascontiguousarray(self.spkcache, dtype=np.float32),
            "spkcache_lengths": np.asarray([spkcache_len], dtype=np.int64),
            "fifo": np.ascontiguousarray(self.fifo, dtype=np.float32),
            "fifo_lengths": np.asarray([fifo_len], dtype=np.int64),
        }

        outputs = self.session.run(None, feeds)
        outmap = dict(zip(self.output_names, outputs))
        preds = np.asarray(outmap["spkcache_fifo_chunk_preds"], dtype=np.float32)
        new_embs = np.asarray(outmap["chunk_pre_encode_embs"], dtype=np.float32)

        valid_model_frames = (current_len + SUBSAMPLING - 1) // SUBSAMPLING

        if fifo_len > 0:
            fifo_preds = preds[:, spkcache_len : spkcache_len + fifo_len, :].copy()
        else:
            fifo_preds = np.zeros((1, 0, NUM_SPEAKER_SLOTS), dtype=np.float32)

        keep = min(self.chunk_len, valid_model_frames)
        start = spkcache_len + fifo_len
        chunk_preds = preds[0, start : start + keep, :].copy()
        chunk_embs = new_embs[:, :keep, :].copy()

        self.fifo = self._concat_axis1(self.fifo, chunk_embs)

        if fifo_len > 0:
            combined = np.concatenate([fifo_preds[0], chunk_preds], axis=0)
            self.fifo_preds = combined[None, :, :]
        else:
            self.fifo_preds = chunk_preds[None, :, :].copy()

        fifo_after = self.fifo.shape[1]
        if fifo_after > self.fifo_limit:
            pop_out_len = self.chunk_len
            pop_out_len = max(pop_out_len, max(0, valid_model_frames - self.fifo_limit) + fifo_len)
            pop_out_len = min(pop_out_len, fifo_after)

            pop_embs = self.fifo[:, :pop_out_len, :].copy()
            pop_preds = self.fifo_preds[:, :pop_out_len, :].copy()

            self._update_silence_profile(pop_embs, pop_preds)

            self.fifo = self.fifo[:, pop_out_len:, :].copy()
            self.fifo_preds = self.fifo_preds[:, pop_out_len:, :].copy()

            self.spkcache = self._concat_axis1(self.spkcache, pop_embs)
            if self.spkcache_preds is not None:
                self.spkcache_preds = self._concat_axis1(self.spkcache_preds, pop_preds)

            if self.spkcache.shape[1] > self.spkcache_limit:
                if self.spkcache_preds is None:
                    initial = preds[:, :spkcache_len, :].copy()
                    self.spkcache_preds = self._concat_axis1(initial, pop_preds)
                self._compress_spkcache()

        return chunk_preds

    def predict(self, features: np.ndarray) -> np.ndarray:
        self.reset()

        total_frames = features.shape[1]
        chunk_stride = self.chunk_len * SUBSAMPLING
        feed_size = (self.chunk_len + self.right_context) * SUBSAMPLING
        num_chunks = (total_frames + chunk_stride - 1) // chunk_stride

        chunks = []
        pbar = progress_bar(num_chunks)
        for idx in range(num_chunks):
            start = idx * chunk_stride
            end = min(start + feed_size, total_frames)
            current_len = end - start
            chunk = features[:, start:end, :].copy()

            if current_len < feed_size:
                padded = np.zeros((1, feed_size, N_MELS), dtype=np.float32)
                padded[:, :current_len, :] = chunk
                chunk = padded

            chunks.append(self._streaming_update(chunk, current_len))
            if pbar is not None:
                pbar.update(1)

        if not chunks:
            return np.zeros((0, NUM_SPEAKER_SLOTS), dtype=np.float32)
        return np.concatenate(chunks, axis=0)


def _import_onnxruntime():
    try:
        import onnxruntime
    except ImportError as e:
        raise RuntimeError(
            f"{_NODE_NAME}: this backend requires the 'onnxruntime' Python package (any build: onnxruntime, "
            "onnxruntime-gpu, ...), which is not installed in this ComfyUI environment. It is not installed "
            "automatically -- install it yourself, then reload this node."
        ) from e
    return onnxruntime


def _select_providers(ort) -> list[str]:
    # Conservative: prefer CUDA only if it's already available in this
    # onnxruntime build (never a requirement), CPU always included so
    # inference works regardless.
    available = ort.get_available_providers()
    providers = []
    if "CUDAExecutionProvider" in available:
        providers.append("CUDAExecutionProvider")
    providers.append("CPUExecutionProvider")
    return providers


_ORT_DISTRIBUTIONS = ("onnxruntime", "onnxruntime-gpu", "onnxruntime-openvino", "onnxruntime-directml")
_REPAIR_HINT = "NexusTools-Setup/NexusTools-Setup.bat (in the NexusTools folder) can check and repair ONNX Runtime."


def _installed_ort_distributions() -> list[str]:
    found = []
    for name in _ORT_DISTRIBUTIONS:
        try:
            found.append(f"{name} {importlib.metadata.version(name)}")
        except importlib.metadata.PackageNotFoundError:
            pass
    return found


def _runtime_notes(ort, device: str, build_cuda: str) -> list[str]:
    """Which device the session runs on, and why it is the CPU when an NVIDIA GPU is there."""
    distributions = _installed_ort_distributions()
    notes = [f"sortformer_v2_1 ran on {device} (ONNX Runtime {ort.__version__})."]
    if len(distributions) > 1:
        notes.append(
            f"WARNING: several ONNX Runtime builds are installed ({', '.join(distributions)}). They share one folder "
            f"and overwrite each other's files; keep only one. {_REPAIR_HINT}"
        )
    if device == "CPU" and torch.cuda.is_available() and torch.version.cuda:
        if "CUDAExecutionProvider" not in ort.get_available_providers():
            cause = f"the installed ONNX Runtime build has no CUDA support ({', '.join(distributions) or 'unknown build'})"
        else:
            cause = f"ONNX Runtime's CUDA provider could not start (built for CUDA {build_cuda or '?'}, PyTorch uses CUDA {torch.version.cuda})"
        notes.append(f"WARNING: an NVIDIA GPU is available, but sortformer_v2_1 ran on the CPU: {cause}. {_REPAIR_HINT}")
    return notes


class SortFormerV21Backend:
    """Loaded SortFormer v2.1 ONNX backend. Satisfies the DiarizationBackend
    protocol: .diarize(waveform, sample_rate, num_speakers,
    min_duration_on_ms) -> DiarizationResult."""

    backend_id = "sortformer_v2_1"

    def __init__(self, model_path: str):
        ort = _import_onnxruntime()
        build_cuda = getattr(getattr(ort.capi, "build_and_package_info", None), "cuda_version", "")
        # ComfyUI has already loaded PyTorch's CUDA DLLs, which serve a GPU build of the same CUDA major
        # version. With another major version, preload_dlls() can still find NVIDIA's pip packages.
        if torch.version.cuda and build_cuda and build_cuda.split(".")[0] != torch.version.cuda.split(".")[0] and hasattr(ort, "preload_dlls"):
            ort.preload_dlls()
        so = ort.SessionOptions()
        so.log_severity_level = 3
        self.session = ort.InferenceSession(model_path, sess_options=so, providers=_select_providers(ort))
        # The session's first provider, not proof that every node runs there: ONNX Runtime may still place single nodes on the CPU.
        self.device = "CUDA" if self.session.get_providers()[0] == "CUDAExecutionProvider" else "CPU"
        self.ort_version = ort.__version__
        self.runtime_notes = _runtime_notes(ort, self.device, build_cuda)
        for note in self.runtime_notes[1:]:
            logging.warning("%s: %s", _NODE_NAME, note)

        input_names = {x.name for x in self.session.get_inputs()}
        output_names = {x.name for x in self.session.get_outputs()}
        missing_inputs = REQUIRED_INPUTS - input_names
        missing_outputs = REQUIRED_OUTPUTS - output_names
        if missing_inputs or missing_outputs:
            raise RuntimeError(
                f"{_NODE_NAME}: this ONNX export does not match the expected sortformer_v2_1 streaming contract. "
                f"Missing inputs: {sorted(missing_inputs)}. Missing outputs: {sorted(missing_outputs)}. "
                f"Found inputs: {sorted(input_names)}. Found outputs: {sorted(output_names)}."
            )

        meta = self.session.get_modelmeta().custom_metadata_map or {}
        self.chunk_len = int(meta.get("chunk_len", DEFAULT_CHUNK_LEN))
        self.fifo_limit = int(meta.get("fifo_len", DEFAULT_FIFO_LEN))
        self.spkcache_limit = int(meta.get("spkcache_len", DEFAULT_SPKCACHE_LEN))
        self.right_context = int(meta.get("right_context", DEFAULT_RIGHT_CONTEXT))

    def _prepare_mono_16k(self, waveform: torch.Tensor, sample_rate: int) -> np.ndarray:
        # Downmix/resample only for this backend's own analysis COPY; the
        # caller (Speaker Diarization - NexusTools) keeps the original vocals
        # tensor completely untouched for the returned AUDIO outputs
        # (vocals/non_vocals/speaker_1..4 never pass through this method).
        # No gain is applied: the model reads absolute log-mel levels, and a
        # peak normalization measurably degraded its results.
        mono = waveform.mean(dim=0) if waveform.shape[0] > 1 else waveform[0]
        if sample_rate != SAMPLE_RATE:
            mono = taf.resample(mono, sample_rate, SAMPLE_RATE)
        audio = mono.detach().cpu().float().numpy()
        return np.ascontiguousarray(np.clip(audio, -1.0, 1.0), dtype=np.float32)

    def diarize(
        self,
        waveform: torch.Tensor,
        sample_rate: int,
        num_speakers: int,
        min_duration_on_ms: int = 0,
    ) -> DiarizationResult:
        logging.info("[NexusTools] SortFormer v2.1: %s | ONNX Runtime %s", self.device, self.ort_version)
        audio = self._prepare_mono_16k(waveform, sample_rate)
        n_audio_samples = audio.shape[0]

        features = _extract_mel_features(audio)
        session = _StreamingSession(self.session, self.chunk_len, self.fifo_limit, self.spkcache_limit, self.right_context)
        preds = session.predict(features)

        min_duration_on_samples = int(round((max(0, min_duration_on_ms) / 1000.0) * SAMPLE_RATE))
        raw_segments = _binarize(preds, n_audio_samples, min_duration_on_samples)

        notes: list[str] = [
            *self.runtime_notes,
            "sortformer_v2_1's ONNX contract has no num_speakers input; the model always predicts against "
            f"{NUM_SPEAKER_SLOTS} fixed internal slots regardless of the requested count.",
        ]

        active_slots_in_order = []
        seen = set()
        for seg in raw_segments:
            if seg["slot"] not in seen:
                seen.add(seg["slot"])
                active_slots_in_order.append(seg["slot"])

        if num_speakers and num_speakers > 0:
            if num_speakers >= len(active_slots_in_order):
                if num_speakers > len(active_slots_in_order):
                    notes.append(
                        f"num_speakers={num_speakers} was requested but only {len(active_slots_in_order)} "
                        "speaker(s) showed genuine activity; no speaker was fabricated to fill the remaining count."
                    )
                kept_slots = set(active_slots_in_order)
            else:
                activity = {}
                for seg in raw_segments:
                    activity[seg["slot"]] = activity.get(seg["slot"], 0) + (seg["end_sample"] - seg["start_sample"])
                ranked = sorted(activity.items(), key=lambda kv: kv[1], reverse=True)
                kept_slots = {slot for slot, _ in ranked[:num_speakers]}
                notes.append(
                    f"num_speakers={num_speakers} was requested; kept only the {num_speakers} most active of "
                    f"{len(active_slots_in_order)} genuinely active speaker slot(s) (post-processing selection, "
                    "not a model-level constraint)."
                )
            raw_segments = [seg for seg in raw_segments if seg["slot"] in kept_slots]
            active_slots_in_order = [slot for slot in active_slots_in_order if slot in kept_slots]

        # after the slot selection above (which ranks by the padded lengths), and only between the speakers kept
        _remove_handoff_padding(raw_segments)

        # Normalize by first appearance: speaker 0 is whichever slot starts speaking first, etc.
        slot_to_index = {slot: i for i, slot in enumerate(active_slots_in_order)}
        segments = [
            Segment(
                start_sec=seg["start_sample"] / SAMPLE_RATE,
                end_sec=seg["end_sample"] / SAMPLE_RATE,
                speaker_index=slot_to_index[seg["slot"]],
            )
            for seg in raw_segments
        ]

        return DiarizationResult(segments=segments, num_speakers_detected=len(active_slots_in_order), notes=notes)
