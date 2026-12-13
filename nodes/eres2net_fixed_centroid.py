"""ERes2Net Fixed Centroids diarization backend (catalogue model D).

Production port of the frozen R&D fixed-centroid harness, which stays the regression oracle and is never imported here. Same two model files as
model B, a different algorithm:

  1. mono 16 kHz analysis copy of the vocals;
  2. pyannote segmentation-3.0 run directly with onnxruntime (CPU), powerset decoding, Hamming-weighted
     consolidation of the overlapping 10 s windows into sparse, non-redundant prototype units;
  3. one ERes2Net 512-D embedding per single-speaker unit, explicitly L2-normalized;
  4. average-linkage cosine clustering of the units of at least FIT_MIN_SECONDS into exactly K clusters; the
     normalized cluster means are the fixed centroids;
  5. dense DENSE_WINDOW_SECONDS windows every DENSE_HOP_SECONDS whose center is speech, each given to its nearest
     centroid; every vocals sample then goes to the cluster with the largest Hamming overlap-add vote.

No smoothing, rescue, boundary repair, scale fusion or speaker counting: K must be given. Each speech sample gets
exactly ONE speaker, so overlapping speech is never in two tracks.

Memory: the segmentation windows are built and run a batch at a time, and the vote is finalized one
VOTE_CHUNK_SECONDS chunk of vocals samples at a time, so neither grows with the length of the recording. Both give
the harness's exact numbers: the same batches reach the model, and every sample receives the same float32 additions
in the same order.
"""

import bisect
import math
from dataclasses import dataclass

import numpy as np
import onnxruntime
import sherpa_onnx
import torch
import torchaudio.functional as taf

from .diarization_common import DiarizationResult, Segment, apply_minimum_region_duration, progress_bar

_NAME = "ERes2Net Fixed Centroids"

SAMPLE_RATE = 16000
SEGMENTATION_BATCH = 8
SEGMENTATION_WINDOW_SHIFT_RATIO = 0.1
EMBEDDING_DIM = 512
MIN_EMBEDDING_FRAMES = 10
FIT_MIN_SECONDS = 1.25
DENSE_WINDOW_SECONDS = 0.5  # the R&D 1.5 s scale is not used in production
DENSE_HOP_SECONDS = 0.25
VOTE_CHUNK_SECONDS = 30
# progress: segmentation batches, unit embeddings, linkage merges, dense windows each fill one equal part of the stage
PROGRESS_PARTS = 4

SINGLE, OVERLAP, TRANSITION = 1, 2, 3


@dataclass
class FixedCentroidTrace:
    """Everything the regression tests compare with the harness. Cluster ids are the harness's (fit clusters ordered
    by their earliest unit), before the first-appearance renumbering of diarize()."""

    units: list  # (start_sec, end_sec, state, embedding_frame_count), every consolidated unit
    speech_intervals: list  # (start_sec, end_sec), merged raw speech activity
    embedded_units: list  # indices into `units` that got an embedding, in order
    embeddings: np.ndarray  # [len(embedded_units), 512] float32, L2-normalized
    fit_units: list  # indices into `embedded_units` used for clustering (duration >= FIT_MIN_SECONDS)
    unit_clusters: np.ndarray  # nearest centroid of every embedded unit
    centroids: np.ndarray  # [K, 512] float32
    windows: list  # (grid_index, cluster), cluster -1 when the window got no embedding
    regions: list  # (start_sample, end_sample, cluster) at the vocals sample rate
    speech_samples: int
    voted_samples: int


def _prepare_mono_16k(waveform: torch.Tensor, sample_rate: int) -> np.ndarray:
    # the analysis copy of model B (sherpa_pyannote_eres2net.py), which the R&D harness reproduces exactly
    mono = waveform.mean(dim=0) if waveform.shape[0] > 1 else waveform[0]
    if sample_rate != SAMPLE_RATE:
        mono = taf.resample(mono, sample_rate, SAMPLE_RATE, lowpass_filter_width=64, rolloff=0.9475937167399596,
                            resampling_method="sinc_interp_kaiser", beta=14.769656459379492)
    return np.ascontiguousarray(np.clip(mono.detach().cpu().float().numpy(), -1.0, 1.0), dtype=np.float32)


def _sample_bounds(start, end, sample_rate, frames):
    first = max(0, min(frames, math.ceil(start * sample_rate)))
    last = max(first, min(frames, math.floor(end * sample_rate)))
    return first, last


def _contiguous(mask):
    padded = np.pad(mask.astype(np.int8), (1, 1))
    edges = np.flatnonzero(np.diff(padded))
    return zip(edges[::2], edges[1::2])


def _merge_intervals(intervals):
    merged = []
    for start, end in sorted(intervals):
        if end <= start:
            continue
        if merged and start <= merged[-1][1]:
            merged[-1] = (merged[-1][0], max(merged[-1][1], end))
        else:
            merged.append((start, end))
    return merged


def _powerset_mapping(num_classes, num_speakers, max_speakers):
    mapping = np.zeros((num_classes, num_speakers), dtype=np.int8)
    index = 1
    for size in range(1, max_speakers + 1):
        if size == 1:
            for left in range(num_speakers):
                mapping[index, left] = 1
                index += 1
        elif size == 2:
            for left in range(num_speakers):
                for right in range(left + 1, num_speakers):
                    mapping[index, left] = mapping[index, right] = 1
                    index += 1
    if index != num_classes:
        raise RuntimeError(f"{_NAME}: unexpected pyannote powerset metadata (mapped {index} of {num_classes} classes)")
    return mapping


def _consolidated_units(session, mono16):
    """-> (units, speech_intervals). Batches of SEGMENTATION_BATCH windows are built, run and folded into per-frame
    accumulators one at a time; only those accumulators (a few float64 values per 17 ms frame) and the raw speech
    intervals are kept."""
    meta = session.get_modelmeta().custom_metadata_map
    sample_rate = int(meta["sample_rate"])
    window_samples = int(meta["window_size"])
    shift_samples = int(SEGMENTATION_WINDOW_SHIFT_RATIO * window_samples)
    receptive_shift = int(meta["receptive_field_shift"])
    receptive_size = int(meta["receptive_field_size"])
    mapping = _powerset_mapping(int(meta["num_classes"]), int(meta["num_speakers"]), int(meta["powerset_max_classes"]))
    input_name = session.get_inputs()[0].name
    output_name = session.get_outputs()[0].name

    duration = len(mono16) / sample_rate
    full_count = max(0, (len(mono16) - window_samples) // shift_samples + 1)
    starts = [index * shift_samples for index in range(full_count)]
    if not starts or starts[-1] + window_samples < len(mono16):
        starts.append(full_count * shift_samples)

    frame_step = receptive_shift / sample_rate
    frame_offset = receptive_size / sample_rate * 0.5
    total_frames = int(len(mono16) / receptive_shift)
    total_weight = np.zeros(total_frames, dtype=np.float64)
    count_weight = np.zeros(total_frames, dtype=np.float64)
    transition_weight = np.zeros(total_frames, dtype=np.float64)
    eligible_weight = np.zeros(total_frames, dtype=np.float64)
    raw_intervals = []
    pbar = progress_bar((len(starts) + SEGMENTATION_BATCH - 1) // SEGMENTATION_BATCH, 0, PROGRESS_PARTS)
    for batch in range(0, len(starts), SEGMENTATION_BATCH):
        batch_starts = starts[batch:batch + SEGMENTATION_BATCH]
        chunks = np.zeros((len(batch_starts), window_samples), dtype=np.float32)
        for row, start in enumerate(batch_starts):
            piece = mono16[start:start + window_samples]
            chunks[row, :len(piece)] = piece
        labels = mapping[np.argmax(session.run([output_name], {input_name: chunks[:, None, :]})[0], axis=-1)]
        hamming = np.hamming(labels.shape[1])
        for row, window_start_sample in enumerate(batch_starts):
            window_start = window_start_sample / sample_rate
            global_start = int(window_start_sample / receptive_shift + 0.5)
            valid_frames = min(labels.shape[1], total_frames - global_start)
            window_labels = labels[row, :valid_frames]
            counts = window_labels.sum(axis=1)
            weight = hamming[:valid_frames]
            target = slice(global_start, global_start + valid_frames)
            total_weight[target] += weight
            count_weight[target] += counts * weight
            active_slots = np.argmax(window_labels, axis=1)
            eligible = np.zeros(valid_frames, dtype=np.float64)
            eligible[1:] = (counts[:-1] == 1) & (counts[1:] == 1)
            changes = np.zeros(valid_frames, dtype=np.float64)
            changes[1:] = eligible[1:] * (active_slots[:-1] != active_slots[1:])
            transition_weight[target] += changes * weight
            eligible_weight[target] += eligible * weight
            centers = window_start + np.arange(valid_frames) * frame_step + frame_offset
            for first, last in _contiguous(counts > 0):
                raw_intervals.append((float(centers[first]), float(min(duration, centers[last - 1] + frame_step))))
        if pbar is not None:
            pbar.update(1)

    count = np.floor(count_weight / np.maximum(total_weight, 1e-12) + 0.5).astype(np.int8)
    transition_score = transition_weight / np.maximum(eligible_weight, 1e-12)
    core_state = np.zeros(total_frames, dtype=np.int8)
    core_state[count == 1] = SINGLE
    core_state[count >= 2] = OVERLAP
    core_state[(core_state == SINGLE) & (transition_score > 0.5)] = TRANSITION
    components = _merge_intervals(raw_intervals)
    core_runs = []
    for state in (SINGLE, OVERLAP, TRANSITION):
        for first, last in _contiguous(core_state == state):
            core_runs.append((state, first * frame_step + frame_offset, min(duration, (last - 1) * frame_step + frame_offset + frame_step)))
    core_runs.sort(key=lambda run: run[1])

    # every speech component is cut at the midpoints between the core runs it contains; core runs outside every
    # component are kept as they are
    expanded = []
    used = set()
    for component_start, component_end in components:
        members = [(index, run) for index, run in enumerate(core_runs) if min(run[2], component_end) > max(run[1], component_start)]
        if not members:
            expanded.append((SINGLE, component_start, component_end))
            continue
        boundaries = [component_start]
        boundaries.extend((left[1][2] + right[1][1]) / 2 for left, right in zip(members, members[1:]))
        boundaries.append(component_end)
        for (index, run), start, end in zip(members, boundaries, boundaries[1:]):
            used.add(index)
            expanded.append((run[0], start, end))
    expanded.extend(run for index, run in enumerate(core_runs) if index not in used)
    expanded.sort(key=lambda row: row[1])

    units = []
    for state, start, end in expanded:
        start, end = float(start), float(end)
        first = max(0, int(math.floor((start - frame_offset) / frame_step)))
        last = min(total_frames, int(math.ceil((end - frame_offset) / frame_step)))
        units.append((start, end, state, max(1, last - first) if state == SINGLE else 0))
    return units, components


def _embedding(extractor, samples):
    """L2-normalized 512-D embedding, or None when the extractor cannot produce a finite one."""
    stream = extractor.create_stream()
    stream.accept_waveform(SAMPLE_RATE, np.ascontiguousarray(samples, dtype=np.float32))
    stream.input_finished()
    if not extractor.is_ready(stream):
        return None
    raw = np.asarray(extractor.compute(stream), dtype=np.float32)
    if raw.shape != (EMBEDDING_DIM,) or not np.isfinite(raw).all():
        return None
    norm = float(np.linalg.norm(raw))
    if not math.isfinite(norm) or norm <= 0:
        return None
    normalized = np.asarray(raw / norm, dtype=np.float32)
    normalized /= np.linalg.norm(normalized)
    return normalized


def _average_linkage(normalized, k):
    """Deterministic unweighted average linkage on cosine distance, down to k clusters (lists of row indices)."""
    cosine = normalized @ normalized.T
    clusters = [[index] for index in range(len(normalized))]
    # one unit per merge; a merge scans every remaining pair, so the first ones take the longest
    pbar = progress_bar(len(clusters) - k, 2, PROGRESS_PARTS) if len(clusters) > k else None
    while len(clusters) > k:
        best = None
        for left in range(len(clusters)):
            for right in range(left + 1, len(clusters)):
                candidate = (float(np.mean(1.0 - cosine[np.ix_(clusters[left], clusters[right])])), left, right)
                if best is None or candidate < best:
                    best = candidate
        _, left, right = best
        clusters[left] = clusters[left] + clusters[right]
        del clusters[right]
        if pbar is not None:
            pbar.update(1)
    return clusters


def _vote_regions(windows, speech_samples_intervals, k, sample_rate, frames):
    """Hamming overlap-add of the dense window assignments, finalized VOTE_CHUNK_SECONDS of samples at a time.
    `windows`: (first_sample, last_sample, cluster) of every embedded window, in time order.
    -> (regions [(start_sample, end_sample, cluster)], speech_samples, voted_samples)."""
    firsts = np.asarray([w[0] for w in windows], dtype=np.int64)
    lasts = np.asarray([w[1] for w in windows], dtype=np.int64)
    hammings = {}
    chunk = max(1, int(VOTE_CHUNK_SECONDS * sample_rate))
    regions = []
    open_region = None
    speech_samples = voted_samples = 0
    for c0 in range(0, frames, chunk):
        c1 = min(frames, c0 + chunk)
        speech = np.zeros(c1 - c0, dtype=bool)
        for first, last in speech_samples_intervals:
            if first < c1 and last > c0:
                speech[max(first, c0) - c0:min(last, c1) - c0] = True
        scores = np.zeros((k, c1 - c0), dtype=np.float32)
        for index in range(int(np.searchsorted(lasts, c0, side="right")), int(np.searchsorted(firsts, c1, side="left"))):
            first, last, cluster = windows[index]
            a, b = max(first, c0), min(last, c1)
            if a >= b:
                continue
            length = last - first
            hamming = hammings.get(length)
            if hamming is None:
                hamming = hammings[length] = np.hamming(length).astype(np.float32)
            scores[cluster, a - c0:b - c0] += hamming[a - first:b - first]
        voted = speech & (scores.max(axis=0) > 0)
        speech_samples += int(speech.sum())
        voted_samples += int(voted.sum())
        labels = np.where(voted, np.argmax(scores, axis=0), -1)
        cuts = [0, *(np.flatnonzero(np.diff(labels)) + 1).tolist(), c1 - c0]
        for s, e in zip(cuts, cuts[1:]):
            cluster = int(labels[s])
            if cluster < 0:
                if open_region:
                    regions.append(tuple(open_region))
                    open_region = None
            elif open_region and open_region[2] == cluster and open_region[1] == c0 + s:
                open_region[1] = c0 + e
            else:
                if open_region:
                    regions.append(tuple(open_region))
                open_region = [c0 + s, c0 + e, cluster]
    if open_region:
        regions.append(tuple(open_region))
    return regions, speech_samples, voted_samples


class Eres2NetFixedCentroidBackend:
    """Satisfies the DiarizationBackend protocol: .diarize(waveform, sample_rate, num_speakers, min_duration_on_ms)."""

    backend_id = "eres2net_fixed_centroid"

    def __init__(self, segmentation_model_path: str, embedding_model_path: str):
        self.segmentation = onnxruntime.InferenceSession(segmentation_model_path, providers=["CPUExecutionProvider"])
        config = sherpa_onnx.SpeakerEmbeddingExtractorConfig(model=embedding_model_path)
        if not config.validate():
            raise RuntimeError(f"{_NAME}: sherpa-onnx rejected the embedding model {embedding_model_path!r}.")
        self.extractor = sherpa_onnx.SpeakerEmbeddingExtractor(config)

    def trace(self, waveform: torch.Tensor, sample_rate: int, k: int) -> FixedCentroidTrace:
        """The whole pipeline with its intermediate state (regression diagnostics; diarize() is built on it)."""
        mono16 = _prepare_mono_16k(waveform, sample_rate)
        units, speech_intervals = _consolidated_units(self.segmentation, mono16)

        embedded_units, rows = [], []
        eligible = [index for index, (_, _, state, frame_count) in enumerate(units) if state == SINGLE and frame_count >= MIN_EMBEDDING_FRAMES]
        pbar = progress_bar(len(eligible), 1, PROGRESS_PARTS)
        for index in eligible:
            first, last = _sample_bounds(units[index][0], units[index][1], SAMPLE_RATE, len(mono16))
            embedding = _embedding(self.extractor, mono16[first:last])
            if embedding is not None:
                embedded_units.append(index)
                rows.append(embedding)
            if pbar is not None:
                pbar.update(1)
        if len(rows) < k:
            raise ValueError(
                f"{_NAME}: found only {len(rows)} usable single-speaker speech unit(s) for num_speakers={k}. "
                "Use a smaller num_speakers, or a recording with more speech from every speaker."
            )
        embeddings = np.stack(rows)
        durations = np.asarray([units[index][1] - units[index][0] for index in embedded_units])
        fit_units = np.flatnonzero(durations >= FIT_MIN_SECONDS).tolist()
        if len(fit_units) < k:
            raise ValueError(
                f"{_NAME}: found only {len(fit_units)} single-speaker speech unit(s) of at least {FIT_MIN_SECONDS} s, "
                f"but num_speakers={k} needs at least {k} to build one reference per speaker. Use a smaller num_speakers, "
                "or a recording with longer turns from every speaker."
            )
        fit_clusters = [[fit_units[i] for i in members] for members in _average_linkage(embeddings[fit_units], k)]
        fit_clusters.sort(key=lambda members: min(units[embedded_units[i]][0] for i in members))
        centroids = []
        for members in fit_clusters:
            centroid = embeddings[members].mean(axis=0)
            centroids.append(centroid / np.linalg.norm(centroid))
        centroids = np.stack(centroids).astype(np.float32)
        unit_clusters = np.argmax(embeddings @ centroids.T, axis=1)

        frames = waveform.shape[-1]
        interval_starts = [start for start, _ in speech_intervals]
        maximum_start = math.floor((frames / sample_rate - DENSE_WINDOW_SECONDS) / DENSE_HOP_SECONDS + 1e-12)
        windows, voters = [], []

        def in_speech(grid_index):
            center = grid_index * DENSE_HOP_SECONDS + DENSE_WINDOW_SECONDS / 2
            at = bisect.bisect_right(interval_starts, center) - 1
            return at >= 0 and center < speech_intervals[at][1]

        # only windows centred in speech run an embedding: they are the units of this bar
        grid = [grid_index for grid_index in range(maximum_start + 1) if in_speech(grid_index)]
        pbar = progress_bar(len(grid), 3, PROGRESS_PARTS)
        for grid_index in grid:
            start = grid_index * DENSE_HOP_SECONDS
            end = start + DENSE_WINDOW_SECONDS
            first16, last16 = _sample_bounds(start, end, SAMPLE_RATE, len(mono16))
            embedding = _embedding(self.extractor, mono16[first16:last16])
            cluster = -1 if embedding is None else int(np.argsort(-(embedding @ centroids.T))[0])
            windows.append((grid_index, cluster))
            if cluster >= 0:
                voters.append((*_sample_bounds(start, end, sample_rate, frames), cluster))
            if pbar is not None:
                pbar.update(1)

        speech = [_sample_bounds(start, end, sample_rate, frames) for start, end in speech_intervals]
        regions, speech_samples, voted_samples = _vote_regions(voters, speech, k, sample_rate, frames)
        return FixedCentroidTrace(units, speech_intervals, embedded_units, embeddings, fit_units, unit_clusters,
                                  centroids, windows, regions, speech_samples, voted_samples)

    def diarize(self, waveform: torch.Tensor, sample_rate: int, num_speakers: int, min_duration_on_ms: int = 0) -> DiarizationResult:
        if num_speakers <= 0:
            raise ValueError(
                f"{_NAME} needs an explicit speaker count: set num_speakers to 1-4. Automatic speaker counting "
                "(num_speakers 0) is not supported by this model."
            )
        trace = self.trace(waveform, sample_rate, num_speakers)
        # speaker 0 is the cluster that speaks first, etc. (the convention of every other backend)
        order = {}
        for _, _, cluster in trace.regions:
            order.setdefault(cluster, len(order))
        segments = [Segment(start_sec=first / sample_rate, end_sec=last / sample_rate, speaker_index=order[cluster])
                    for first, last, cluster in trace.regions]
        notes = [f"{_NAME} gives every speech sample to exactly one speaker: overlapping speech is not kept in two tracks."]
        if len(order) < num_speakers:
            notes.append(f"num_speakers={num_speakers} was requested; only {len(order)} speaker(s) received a region.")
        return apply_minimum_region_duration(DiarizationResult(segments=segments, num_speakers_detected=len(order), notes=notes), min_duration_on_ms)
