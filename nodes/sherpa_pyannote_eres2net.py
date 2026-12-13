"""sherpa-onnx (pyannote segmentation 3.0 + 3D-Speaker ERes2Net base) diarization backend.

Fixed, non-configurable pipeline validated during Phase 5 R&D: pyannote
segmentation-3.0 ONNX (fp32) + 3D-Speaker ERes2Net base ONNX, clustered with
sherpa-onnx's FastClustering. Only the two NexusTools-public parameters
(num_speakers, min_duration_on_ms) are forwarded from Speaker Diarization -
NexusTools; every other sherpa parameter below is the exact value recovered
from the validated R&D test script and is not exposed as a widget.

sherpa_onnx is imported lazily (inside __init__, never at module import
time) so that importing NexusTools -- and using the sortformer_v2_1 backend
-- keep working when sherpa_onnx is not installed. Selecting this backend
without sherpa_onnx installed raises one clear, actionable error instead.
"""

import numpy as np
import torch
import torchaudio.functional as taf

from .diarization_common import MAX_SPEAKERS, DiarizationResult, Segment, progress_bar

_NODE_NAME = "sherpa_pyannote_eres2net backend"

SHERPA_ONNX_REQUIRED_VERSION = "1.13.8"

# --- fixed sherpa configuration recovered from the validated R&D test script
# (test_sherpa_diarization_isole.py); not exposed as widgets ---
SAMPLE_RATE = 16000
WINDOW_SHIFT_RATIO = 0.1
CLUSTERING_THRESHOLD = 0.5
MIN_DURATION_OFF = 0.5  # seconds; fixed for Phase 5 -- not exposed as a widget


def _import_sherpa_onnx():
    try:
        import sherpa_onnx
    except ImportError as e:
        raise RuntimeError(
            f"{_NODE_NAME}: this backend requires the 'sherpa-onnx' Python package "
            f"(sherpa-onnx=={SHERPA_ONNX_REQUIRED_VERSION}), which is not installed in this "
            "ComfyUI environment. It is not installed automatically -- install it yourself, "
            "then reload this node."
        ) from e
    return sherpa_onnx


class SherpaPyannoteEres2NetBackend:
    """Loaded sherpa-onnx (pyannote segmentation 3.0 + ERes2Net base) backend.
    Satisfies the DiarizationBackend protocol: .diarize(waveform, sample_rate,
    num_speakers, min_duration_on_ms) -> DiarizationResult."""

    backend_id = "sherpa_pyannote_eres2net"

    def __init__(self, segmentation_model_path: str, embedding_model_path: str):
        # Dependency check happens first, before either model path is even
        # touched, so an absent sherpa_onnx always produces the specific
        # "requires sherpa-onnx==1.13.8" error rather than a path/contract one.
        self._sherpa_onnx = _import_sherpa_onnx()
        self.segmentation_model_path = segmentation_model_path
        self.embedding_model_path = embedding_model_path

        # Build once here with a neutral (auto-cluster) config purely to fail
        # fast in DiarizationModelEntry.load() if the two model files/ONNX contract
        # are unusable -- mirrors SortFormer's load-time session validation.
        # The real per-run diarizer is (re)built in diarize() because sherpa
        # bakes num_clusters/min_duration_on into its config at construction
        # time, and those vary per Speaker Diarization call.
        self._build_diarizer(num_clusters=-1, min_duration_on=0.3)

    def _build_diarizer(self, num_clusters: int, min_duration_on: float):
        sherpa_onnx = self._sherpa_onnx
        config = sherpa_onnx.OfflineSpeakerDiarizationConfig(
            segmentation=sherpa_onnx.OfflineSpeakerSegmentationModelConfig(
                pyannote=sherpa_onnx.OfflineSpeakerSegmentationPyannoteModelConfig(
                    model=self.segmentation_model_path,
                    window_shift_ratio=WINDOW_SHIFT_RATIO,
                )
            ),
            embedding=sherpa_onnx.SpeakerEmbeddingExtractorConfig(model=self.embedding_model_path),
            clustering=sherpa_onnx.FastClusteringConfig(
                num_clusters=num_clusters,
                threshold=CLUSTERING_THRESHOLD,
            ),
            min_duration_on=min_duration_on,
            min_duration_off=MIN_DURATION_OFF,
        )
        if not config.validate():
            raise RuntimeError(
                f"{_NODE_NAME}: sherpa-onnx rejected its own configuration for "
                f"{self.segmentation_model_path!r} / {self.embedding_model_path!r} "
                "(invalid or incompatible model file)."
            )
        diarizer = sherpa_onnx.OfflineSpeakerDiarization(config)
        if diarizer.sample_rate != SAMPLE_RATE:
            raise RuntimeError(
                f"{_NODE_NAME}: loaded sherpa models expect {diarizer.sample_rate} Hz, "
                f"not the {SAMPLE_RATE} Hz this backend always resamples its analysis copy to."
            )
        return diarizer

    def _prepare_mono_16k(self, waveform: torch.Tensor, sample_rate: int) -> np.ndarray:
        # Same analysis-copy contract as the SortFormer backend: downmix/
        # resample only this backend's own COPY; the caller (Speaker
        # Diarization - NexusTools) keeps the original vocals tensor completely
        # untouched for the returned AUDIO outputs.
        mono = waveform.mean(dim=0) if waveform.shape[0] > 1 else waveform[0]
        if sample_rate != SAMPLE_RATE:
            # torchaudio.functional.resample's own default quality
            # (lowpass_filter_width=6) aliases enough to measurably change
            # sherpa's clustering output on acoustically-close speakers
            # (confirmed: identical audio resampled at the default quality
            # collapsed a genuine 2-speaker clip to 1 forced cluster, while
            # torchaudio's own documented "best quality" kaiser preset -- no
            # new dependency, same function -- kept it at 2). Use that preset
            # for this backend's analysis copy only.
            mono = taf.resample(
                mono,
                sample_rate,
                SAMPLE_RATE,
                lowpass_filter_width=64,
                rolloff=0.9475937167399596,
                resampling_method="sinc_interp_kaiser",
                beta=14.769656459379492,
            )
        audio = mono.detach().cpu().float().numpy()
        return np.ascontiguousarray(np.clip(audio, -1.0, 1.0), dtype=np.float32)

    def diarize(
        self,
        waveform: torch.Tensor,
        sample_rate: int,
        num_speakers: int,
        min_duration_on_ms: int = 0,
    ) -> DiarizationResult:
        audio = self._prepare_mono_16k(waveform, sample_rate)

        # Phase 5 num_speakers contract: 0 = auto. sherpa's own auto sentinel
        # is -1 (its FastClusteringConfig default), NOT 0 -- so 0 must be
        # translated, never passed through. 1-4 forces exactly that many
        # clusters: unlike sortformer_v2_1 (which only ever narrows down
        # genuinely detected activity and never fabricates a speaker to reach
        # a requested count), sherpa's FastClustering can and will split a
        # single genuine speaker into more than one cluster if asked to.
        num_clusters = -1 if num_speakers <= 0 else num_speakers

        # min_duration_on_ms is the NexusTools public contract and takes
        # precedence over the historical R&D value (0.3s): 0 means no
        # minimum-on filtering.
        min_duration_on = max(0, min_duration_on_ms) / 1000.0

        diarizer = self._build_diarizer(num_clusters=num_clusters, min_duration_on=min_duration_on)
        # sherpa's own progress counts its embedding chunks only; the segmentation it runs first reports nothing.
        # An interruption raised by the ComfyUI hook inside the callback leaves process() unchanged.
        pbar = progress_bar(1)  # its real total comes with sherpa's first callback
        if pbar is None:
            result = diarizer.process(audio).sort_by_start_time()
        else:
            def report(done, total):
                pbar.update_absolute(done, total)
                return 0

            result = diarizer.process(audio, callback=report).sort_by_start_time()

        notes: list[str] = [
            "sherpa_pyannote_eres2net clusters with sherpa-onnx FastClustering: when num_speakers is 1-4 it "
            "forces exactly that many speaker clusters (it can split a single genuine speaker into more than "
            "one if requested), unlike sortformer_v2_1 which only ever narrows down genuinely detected "
            "activity and never fabricates a speaker to reach a requested count."
        ]

        raw_segments = [{"start": float(r.start), "end": float(r.end), "speaker": int(r.speaker)} for r in result]

        speakers_in_order: list[int] = []
        seen: set[int] = set()
        for seg in raw_segments:
            if seg["speaker"] not in seen:
                seen.add(seg["speaker"])
                speakers_in_order.append(seg["speaker"])

        if len(speakers_in_order) > MAX_SPEAKERS:
            activity: dict[int, float] = {}
            for seg in raw_segments:
                activity[seg["speaker"]] = activity.get(seg["speaker"], 0.0) + (seg["end"] - seg["start"])
            ranked = sorted(activity.items(), key=lambda kv: kv[1], reverse=True)
            kept = {spk for spk, _ in ranked[:MAX_SPEAKERS]}
            notes.append(
                f"sherpa reported {len(speakers_in_order)} speaker clusters, more than the {MAX_SPEAKERS} "
                f"NexusTools supports; kept only the {MAX_SPEAKERS} most active (by total active duration) "
                "and dropped the rest."
            )
            raw_segments = [seg for seg in raw_segments if seg["speaker"] in kept]
            speakers_in_order = [spk for spk in speakers_in_order if spk in kept]

        # Normalize by first appearance, same convention as sortformer_v2_1:
        # speaker 0 is whichever cluster starts speaking first, etc.
        speaker_to_index = {spk: i for i, spk in enumerate(speakers_in_order)}
        segments = [
            Segment(start_sec=seg["start"], end_sec=seg["end"], speaker_index=speaker_to_index[seg["speaker"]])
            for seg in raw_segments
        ]

        return DiarizationResult(segments=segments, num_speakers_detected=len(speakers_in_order), notes=notes)
