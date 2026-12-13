"""One shared CosyVoice3 VC backend: flow + HiFT (torch, placed by the Model Loader's model patcher) and the speech tokenizer +
CAMPPlus ONNX sessions (CPU). The Target is the speech to convert (CosyVoice's source speech), the Source the voice to give it
(CosyVoice's prompt)."""

import hashlib
from collections import OrderedDict
from contextlib import contextmanager

import onnxruntime as ort
import torch

from . import audio
from .architecture import build_torch_components
from .discovery import validate_v1_hashes

SAMPLE_RATE = 24000
MEL_HOP = 480  # output samples per mel frame (20 ms)


def _cpu_session(path):
    if "CPUExecutionProvider" not in ort.get_available_providers():
        raise RuntimeError("onnxruntime has no CPUExecutionProvider.")
    options = ort.SessionOptions()
    options.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
    options.intra_op_num_threads = 1
    session = ort.InferenceSession(path, sess_options=options, providers=["CPUExecutionProvider"])
    if session.get_providers() != ["CPUExecutionProvider"]:
        raise RuntimeError(f"{path}: expected CPUExecutionProvider only, got {session.get_providers()}.")
    return session


# The conversion is very sensitive to float32 precision: TF32 or bf16 matmuls give an audibly different rendering. It runs at the
# precision of the approved reference (PyTorch's defaults): IEEE float32 matmuls, TF32 allowed in cuDNN convolutions, IEEE float32
# oneDNN on CPU. Other nodes change these settings for the whole process (some at import); they are set for the conversion only and
# restored after it. They stay process-wide meanwhile: a thread of another node running at the same time gets them too.
@contextmanager
def reference_precision():
    b = torch.backends
    if not hasattr(b.cuda.matmul, "fp32_precision"):  # PyTorch without the fp32_precision API: its legacy settings
        old = torch.get_float32_matmul_precision(), b.cudnn.allow_tf32
        try:
            torch.set_float32_matmul_precision("highest")
            b.cudnn.allow_tf32 = True
            yield
        finally:
            torch.set_float32_matmul_precision(old[0])
            b.cudnn.allow_tf32 = old[1]
        return
    # per op: an op's own setting overrides its backend's; reading the legacy settings would raise once the new API was used
    pinned = ((b.cuda.matmul, "ieee"), (b.cudnn.conv, "tf32"), (b.mkldnn.matmul, "ieee"), (b.mkldnn.conv, "ieee"))
    old = [op.fp32_precision for op, _ in pinned]
    try:
        for op, value in pinned:
            op.fp32_precision = value
        yield
    finally:
        for (op, _), value in zip(pinned, old):
            op.fp32_precision = value


FEATURE_CACHE = 4  # analyses kept per role (New voice, Original voice): a few small CPU tensors each


def _samples_key(speech, rate):
    return f"{hashlib.sha256(speech.numpy().tobytes()).hexdigest()}|{rate}"


class CosyVoice3VCBackend:
    def __init__(self, artifacts, model_id, components, tokenizer_session, campplus_session):
        self.artifacts = artifacts
        self.model_id = model_id  # SHA-256 of the five verified files' SHA-256: what was loaded, whatever its folder or file dates
        self.components = components
        self.tokenizer_session = tokenizer_session
        self.campplus_session = campplus_session
        # The CPU analyses of the last voices converted, by their exact samples and rate (this model's: they live with it): a voice the
        # next conversion receives unchanged is not analysed again -- its speech tokens are most of a conversion's time. Deterministic, so
        # a kept analysis is the very one it would compute. Bounded (FEATURE_CACHE per role, the oldest dropped), under 3 MB at 30 s.
        self._voices = OrderedDict()
        self._speeches = OrderedDict()

    @classmethod
    def create(cls, artifacts):
        digests = validate_v1_hashes(artifacts)
        model_id = hashlib.sha256("\n".join(f"{n} {d}" for n, d in sorted(digests.items())).encode()).hexdigest()
        components = build_torch_components(artifacts)
        return cls(artifacts, model_id, components, _cpu_session(artifacts.paths["speech_tokenizer_v3.onnx"]),
                   _cpu_session(artifacts.paths["campplus.onnx"]))

    def _voice_features(self, src, src_rate):
        src_16k = audio.resample(src, src_rate, 16000)
        return {"prompt_token": audio.speech_tokens(src_16k, self.tokenizer_session)[0],
                "prompt_feat": audio.prompt_mel(audio.resample(src, src_rate, 24000)),
                "embedding": audio.speaker_embedding(src_16k, self.campplus_session)[0]}

    def _speech_tokens(self, tgt, tgt_rate):
        return audio.speech_tokens(audio.resample(tgt, tgt_rate, 16000), self.tokenizer_session)[0]

    @staticmethod
    def _kept(store, voice, analyse):
        key = _samples_key(*voice)
        if key in store:
            store.move_to_end(key)
        else:
            store[key] = analyse(*voice)
            while len(store) > FEATURE_CACHE:
                store.popitem(last=False)
        return store[key]

    def features(self, target, source):
        """target/source: (mono [1, T] float32 CPU, sample_rate) from audio.check_audio."""
        return {"source_token": self._kept(self._speeches, target, self._speech_tokens), **self._kept(self._voices, source, self._voice_features)}

    def flow_mel(self, f, device):
        token, prompt_token, prompt_feat = f["source_token"], f["prompt_token"], f["prompt_feat"]
        mel, _ = self.components.flow.inference(token=token.to(device, dtype=torch.int32),
                                                token_len=torch.tensor([token.shape[1]], dtype=torch.int32, device=device),
                                                prompt_token=prompt_token.to(device),
                                                prompt_token_len=torch.tensor([prompt_token.shape[1]], dtype=torch.int32, device=device),
                                                prompt_feat=prompt_feat.to(device),
                                                prompt_feat_len=torch.tensor([prompt_feat.shape[1]], dtype=torch.int32, device=device),
                                                embedding=f["embedding"].to(device), streaming=False, finalize=True)
        return mel

    def convert(self, target, source, device):
        """The Target converted to the Source voice, on the Target's timeline: {"waveform": [1, 1, T] float32 CPU, "sample_rate": 24000}."""
        with reference_precision():
            f = self.features(target, source)
            speech, _ = self.components.hift.inference(speech_feat=self.flow_mel(f, device), finalize=True)
        waveform = speech.to(device="cpu", dtype=torch.float32).reshape(-1)
        if waveform.shape[0] == 0 or not bool(torch.isfinite(waveform).all()):
            raise RuntimeError("Voice conversion produced empty or non-finite audio.")
        # flow.inference returns the frames after the M prompt mel frames of a 2 * (P + S) frame sequence (P Source tokens, then the
        # S Target tokens, 2 frames each): its first 2P - M frames carry no Target content
        lead = (2 * f["prompt_token"].shape[1] - f["prompt_feat"].shape[1]) * MEL_HOP
        waveform = waveform[lead:] if lead >= 0 else torch.cat([waveform.new_zeros(-lead), waveform])
        return {"waveform": waveform.reshape(1, 1, -1), "sample_rate": SAMPLE_RATE}
