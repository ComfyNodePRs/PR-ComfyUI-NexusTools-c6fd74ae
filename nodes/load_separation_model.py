"""Load Separation Model - NexusTools.

Loads a Mel-Band RoFormer vocal/instrument separation checkpoint. Uses the
vendored, independently-sourced architecture in melband_roformer.py (adapted
from lucidrains/BS-RoFormer and ZFTurbo/Music-Source-Separation-Training,
both MIT; see THIRD_PARTY_NOTICES.md) -- NOT the ComfyUI-MelBandRoFormer
custom node, which this package does not depend on or import.

The model is wrapped in a normal comfy.model_patcher.CoreModelPatcher, the
same pattern core's own non-diffusion loaders (e.g. UpscaleModelLoader) use,
so it participates in ComfyUI's ordinary device/memory management. No second
model cache is kept here.
"""

import comfy.model_management
import comfy.model_patcher
import comfy.utils
import folder_paths
from comfy_api.latest import io

from .diarization_common import SEPARATION_MODEL_CATEGORY, SeparationModel, SeparationModelType

_NODE_NAME = "Load Separation Model - NexusTools"

# Matches the published MelBandRoFormer_fp16 checkpoint's training config.
_MODEL_CONFIG = dict(
    dim=384,
    depth=6,
    stereo=True,
    num_stems=1,
    time_transformer_depth=1,
    freq_transformer_depth=1,
    num_bands=60,
    dim_head=64,
    heads=8,
    attn_dropout=0,
    ff_dropout=0,
    flash_attn=True,
    dim_freqs_in=1025,
    sample_rate=44100,
    stft_n_fft=2048,
    stft_hop_length=441,
    stft_win_length=2048,
    stft_normalized=False,
    mask_estimator_depth=2,
    multi_stft_resolution_loss_weight=1.0,
    multi_stft_resolutions_window_sizes=(4096, 2048, 1024, 512, 256),
    multi_stft_hop_size=147,
    multi_stft_normalized=False,
)


class LoadSeparationModelNexusTools(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id="NexusTools_LoadSeparationModel",
            display_name="Load Separation Model - NexusTools",
            category="NexusTools/Diarization",
            description="Loads a vocal/instrument separation model checkpoint for use by Speaker Diarization - NexusTools.",
            inputs=[
                io.Combo.Input(
                    "model_name",
                    options=folder_paths.get_filename_list(SEPARATION_MODEL_CATEGORY),
                    tooltip=(
                        f"Checkpoint file from the '{SEPARATION_MODEL_CATEGORY}' model folder "
                        "(see folder_paths / extra_model_paths.yaml). Models are not downloaded automatically."
                    ),
                ),
            ],
            outputs=[
                SeparationModelType.Output(display_name="separation_model"),
            ],
        )

    @classmethod
    def execute(cls, model_name: str) -> io.NodeOutput:
        if not model_name:
            raise ValueError(
                f"{_NODE_NAME}: no model selected. Place a checkpoint in the "
                f"'{SEPARATION_MODEL_CATEGORY}' model folder; models are not downloaded automatically."
            )
        model_path = folder_paths.get_full_path_or_raise(SEPARATION_MODEL_CATEGORY, model_name)

        # Imported here, like the diarization backends: a missing librosa / rotary-embedding-torch only stops this node, never the pack
        try:
            from .melband_roformer import MelBandRoformer
        except ModuleNotFoundError as e:
            raise RuntimeError(
                f"{_NODE_NAME}: Mel-Band RoFormer needs the Python package '{e.name}' "
                "(librosa and rotary-embedding-torch are listed in this pack's requirements.txt)."
            ) from e

        try:
            # comfy.utils.load_torch_file safely loads .safetensors (and,
            # with safe_load=True, legacy .pt/.ckpt via weights_only torch
            # loading) without executing arbitrary pickle code.
            state_dict = comfy.utils.load_torch_file(model_path, safe_load=True)
            model = MelBandRoformer(**_MODEL_CONFIG)
            missing, unexpected = model.load_state_dict(state_dict, strict=False)
            if missing or unexpected:
                raise RuntimeError(
                    f"checkpoint does not match the expected Mel-Band RoFormer architecture "
                    f"({len(missing)} missing key(s), {len(unexpected)} unexpected key(s))"
                )
            model.eval()
        except Exception as e:
            raise RuntimeError(f"{_NODE_NAME}: failed to load {model_path!r}: {e}") from e

        patcher = comfy.model_patcher.CoreModelPatcher(
            model,
            load_device=comfy.model_management.get_torch_device(),
            offload_device=comfy.model_management.unet_offload_device(),
        )

        return io.NodeOutput(
            SeparationModel(backend_id="melband_roformer", model_path=model_path, model=model, patcher=patcher)
        )
