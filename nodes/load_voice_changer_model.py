"""Voice Changer Model Loader - NexusTools.

Loads Fun-CosyVoice3-0.5B-2512 for voice conversion with the NexusTools backend in cosyvoice3_vc/ (code ported from CosyVoice,
Matcha-TTS, openai-whisper and x-transformers; see THIRD_PARTY_NOTICES.md). The model is a folder under the 'cosyvoice' model
category; its five VC files may sit in a nested folder (a Hugging Face cache layout) and must match the supported V1 hashes.
The torch part is wrapped in one CoreModelPatcher, the ONNX feature extractors run on the CPU. Models are never downloaded.
"""

import os
from dataclasses import dataclass
from typing import Any

import comfy.model_management
import comfy.model_patcher
import folder_paths
from comfy_api.latest import io

from .cosyvoice3_vc.discovery import list_model_names, resolve_model

MODEL_CATEGORY = "cosyvoice"
# the only choice when no model folder is found: refused by validate_inputs() with the steps to take, never taken for a model
NO_MODEL = "(no model found)"
VoiceChangerModelType = io.Custom("NEXUSTOOLS_COSYVOICE3_VC_MODEL")

# the normal ComfyUI/models/cosyvoice folder, appended after any path extra_model_paths.yaml already gives this category
folder_paths.add_model_folder_path(MODEL_CATEGORY, os.path.join(folder_paths.models_dir, MODEL_CATEGORY))


def model_problem(model_name):
    """What stops model_name from loading, in words for the user; None when its folder holds the five VC files. Shared by prompt
    validation and the Loader's on-node warning. No hashing here (execute() verifies the files): one directory walk at most."""
    roots = folder_paths.get_folder_paths(MODEL_CATEGORY)
    installed = list_model_names(roots)
    if not installed:
        return (f"No CosyVoice3 model found in the '{MODEL_CATEGORY}' model folders registered by ComfyUI: {'; '.join(roots)}. Place the "
                "Fun-CosyVoice3-0.5B-2512 model folder in one of them, then press R (refresh). Models are never downloaded automatically.")
    if model_name not in installed:
        return (f"Model '{model_name}' is not available. Select an installed CosyVoice3 model ({', '.join(installed)}) "
                "or install the missing one, then save the workflow.")
    try:
        resolve_model(model_name, roots)
    except (OSError, ValueError) as e:
        return f"Model '{model_name}' cannot be used: {e}"
    return None


@dataclass
class VoiceChangerModel:
    """Opaque handle produced by this node and consumed only by Voice Changer - NexusTools."""
    backend: Any  # cosyvoice3_vc.runtime.CosyVoice3VCBackend
    patcher: Any  # comfy.model_patcher.CoreModelPatcher wrapping backend.components (flow + HiFT)


class VoiceChangerModelLoaderNexusTools(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id="NexusTools_VoiceChangerModelLoader",
            display_name="Voice Changer Model Loader - NexusTools",
            category="NexusTools/Audio",
            description="Loads the Fun-CosyVoice3-0.5B-2512 voice conversion model for Voice Changer - NexusTools.",
            inputs=[
                io.Combo.Input(
                    "model_name",
                    options=list(list_model_names(folder_paths.get_folder_paths(MODEL_CATEGORY))) or [NO_MODEL],
                    tooltip=f"A model folder inside a '{MODEL_CATEGORY}' model folder (see extra_model_paths.yaml). Models are not downloaded automatically.",
                ),
            ],
            outputs=[VoiceChangerModelType.Output(display_name="voice_changer_model")],
        )

    @classmethod
    def fingerprint_inputs(cls, model_name: str):
        # model files replaced on disk (other sizes or dates): the node runs again, so the new files are hashed before any conversion
        try:
            return resolve_model(model_name, folder_paths.get_folder_paths(MODEL_CATEGORY)).fingerprint
        except (OSError, ValueError):  # execute() reports it
            return model_name

    @classmethod
    def validate_inputs(cls, model_name: str):
        # only for a Loader the prompt really runs (a Pause gate that leaves it out leaves it unchecked); replaces "Value not in list"
        return model_problem(model_name) or True

    @classmethod
    def execute(cls, model_name: str) -> io.NodeOutput:
        artifacts = resolve_model(model_name, folder_paths.get_folder_paths(MODEL_CATEGORY))
        try:
            # imported here: a missing onnxruntime only stops this node, never the pack
            from .cosyvoice3_vc.runtime import CosyVoice3VCBackend
        except ModuleNotFoundError as e:
            raise RuntimeError(f"Voice Changer Model Loader - NexusTools needs the Python package '{e.name}' (install the onnxruntime build "
                               "that fits your machine; it is deliberately not in requirements.txt).") from e
        backend = CosyVoice3VCBackend.create(artifacts)
        patcher = comfy.model_patcher.CoreModelPatcher(backend.components, load_device=comfy.model_management.get_torch_device(),
                                                       offload_device=comfy.model_management.unet_offload_device())
        return io.NodeOutput(VoiceChangerModel(backend, patcher))
