"""VC audio contract and the three feature paths of CosyVoice3's VC frontend (speech tokens, CAMPPlus embedding, prompt mel),
computed exactly as cosyvoice/cli/frontend.py does, from the original waveform resampled independently for each path."""

import functools

import numpy as np
import torch
import torchaudio
import torchaudio.compliance.kaldi as kaldi

from .upstream.matcha_audio import mel_spectrogram
from .upstream.whisper_audio import log_mel_spectrogram

MAX_SECONDS = 30.0


def check_audio(waveform, sample_rate, label):
    """[1, C, T] float AUDIO from audio_input() -> mono [1, T] float32 CPU tensor. Refuses what V1 does not convert, never alters it."""
    if waveform.shape[0] != 1:
        raise ValueError(f"{label}: one audio clip expected, got a batch of {waveform.shape[0]}.")
    if waveform.shape[1] not in (1, 2):
        raise ValueError(f"{label}: mono or stereo audio expected, got {waveform.shape[1]} channels.")
    if not waveform.is_floating_point():
        raise ValueError(f"{label}: floating-point audio expected, got {waveform.dtype}.")
    if not bool(torch.isfinite(waveform).all()):
        raise ValueError(f"{label}: audio contains NaN or infinite samples.")
    seconds = waveform.shape[-1] / sample_rate
    if seconds > MAX_SECONDS:
        raise ValueError(f"{label}: audio is {seconds:.2f} s long, the maximum is {MAX_SECONDS:g} s. Shorten it before this node (for example with a Load Audio region).")
    return waveform[0].to(device="cpu", dtype=torch.float32).mean(dim=0, keepdim=True)


def resample(speech, sample_rate, target_rate):
    if sample_rate == target_rate:
        return speech
    return torchaudio.transforms.Resample(orig_freq=sample_rate, new_freq=target_rate)(speech)


def speech_tokens(speech_16k, session):
    feat = log_mel_spectrogram(speech_16k, n_mels=128)
    inputs = session.get_inputs()
    tokens = session.run(None, {inputs[0].name: feat.detach().cpu().numpy(),
                                inputs[1].name: np.array([feat.shape[2]], dtype=np.int32)})[0].flatten().tolist()
    return torch.tensor([tokens], dtype=torch.int32), feat


def speaker_embedding(speech_16k, session):
    feat = kaldi.fbank(speech_16k, num_mel_bins=80, dither=0, sample_frequency=16000)
    feat = feat - feat.mean(dim=0, keepdim=True)
    embedding = session.run(None, {session.get_inputs()[0].name: feat.unsqueeze(dim=0).cpu().numpy()})[0].flatten().tolist()
    return torch.tensor([embedding]), feat


prompt_mel_extractor = functools.partial(mel_spectrogram, n_fft=1920, num_mels=80, sampling_rate=24000, hop_size=480, win_size=1920,
                                         fmin=0, fmax=None, center=False)


def prompt_mel(speech_24k):
    return prompt_mel_extractor(speech_24k).squeeze(dim=0).transpose(0, 1).unsqueeze(dim=0)

