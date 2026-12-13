"""Explicit construction of the Fun-CosyVoice3-0.5B-2512 flow (DiT) and causal HiFT, with the cosyvoice3.yaml parameters
(the YAML itself is never executed), and strict weights_only checkpoint loading."""

from types import SimpleNamespace

import torch

from .upstream.dit import DiT
from .upstream.f0_predictor import CausalConvRNNF0Predictor
from .upstream.flow import CausalMaskedDiffWithDiT
from .upstream.flow_matching import CausalConditionalCFM
from .upstream.hift import CausalHiFTGenerator
from .upstream.pre_lookahead import PreLookaheadLayer

class TorchComponents(torch.nn.Module):
    def __init__(self, flow, hift):
        super().__init__()
        self.flow = flow
        self.hift = hift


# Construction order matters: HiFT's fixed noise tables (rand_ini, sine_waves, uv) are drawn from the CPU generator after the
# CFM reseeds it to 0, so everything built between them must follow HyperPyYAML's order (nested objects first, document order).
def build_flow_v1():
    pre_lookahead_layer = PreLookaheadLayer(in_channels=80, channels=1024, pre_lookahead_len=3)
    cfm_params = SimpleNamespace(**{"sigma_min": 1e-06, "solver": "euler", "t_scheduler": "cosine",
                                     "training_cfg_rate": 0.2, "inference_cfg_rate": 0.7, "reg_loss_type": "l1"})
    estimator = DiT(dim=1024, depth=22, heads=16, dim_head=64, ff_mult=2, mel_dim=80, mu_dim=80, spk_dim=80, out_channels=80,
                    static_chunk_size=50, num_decoding_left_chunks=-1)
    decoder = CausalConditionalCFM(in_channels=240, n_spks=1, spk_emb_dim=80, cfm_params=cfm_params, estimator=estimator)
    return CausalMaskedDiffWithDiT(input_size=80, output_size=80, spk_embed_dim=192, output_type="mel", vocab_size=6561,
                                   input_frame_rate=25, only_mask_loss=True, token_mel_ratio=2, pre_lookahead_len=3,
                                   pre_lookahead_layer=pre_lookahead_layer, decoder=decoder)


def build_hift_v1():
    f0_predictor = CausalConvRNNF0Predictor(num_class=1, in_channels=80, cond_channels=512)
    return CausalHiFTGenerator(in_channels=80, base_channels=512, nb_harmonics=8, sampling_rate=24000, nsf_alpha=0.1, nsf_sigma=0.003,
                               nsf_voiced_threshold=10, upsample_rates=[8, 5, 3], upsample_kernel_sizes=[16, 11, 7],
                               istft_params={"n_fft": 16, "hop_len": 4}, resblock_kernel_sizes=[3, 7, 11],
                               resblock_dilation_sizes=[[1, 3, 5], [1, 3, 5], [1, 3, 5]], source_resblock_kernel_sizes=[7, 7, 11],
                               source_resblock_dilation_sizes=[[1, 3, 5], [1, 3, 5], [1, 3, 5]], lrelu_slope=0.1, audio_limit=0.99,
                               conv_pre_look_right=4, f0_predictor=f0_predictor)


def load_strict_state(module, path, label):
    state = torch.load(path, map_location="cpu", weights_only=True)
    if not isinstance(state, dict) or not all(isinstance(k, str) and torch.is_tensor(v) for k, v in state.items()):
        raise ValueError(f"{label}: {path} is not a plain state dict of tensors.")
    # upstream strips a 'generator.' prefix from HiFT keys; the supported checkpoint has none, so nothing is renamed here
    if any(k.startswith("generator.") for k in state):
        raise ValueError(f"{label}: {path} has 'generator.'-prefixed keys (a HiFiGAN training checkpoint), not supported.")
    module.load_state_dict(state, strict=True)


def build_torch_components(artifacts):
    with torch.random.fork_rng(devices=[]):
        flow = build_flow_v1()
        hift = build_hift_v1()
    load_strict_state(flow, artifacts.paths["flow.pt"], "flow")
    load_strict_state(hift, artifacts.paths["hift.pt"], "hift")
    return TorchComponents(flow, hift).eval()
