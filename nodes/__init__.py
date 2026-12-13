# Each node lives in its own module under nodes/. Import node classes here
# and append them to NODE_LIST as they are added.

from .save_video import SaveVideoContinueNexusTools, SaveVideoNexusTools
from .save_audio import SaveAudioContinueNexusTools, SaveAudioNexusTools
from .preview_audio import PreviewAudioContinueNexusTools, PreviewAudioNexusTools
from .mixer import MixerContinueNexusTools, MixerNexusTools
from .load_preset import LoadPresetNexusTools
from .fx_chain import FxLoaderNexusTools
from .vu_meter import VUMeterNexusTools
from .load_audio import LoadAudioNexusTools
from .load_video import LoadVideoNexusTools
from .video_frame_extractor import VideoFrameExtractorNexusTools
from .video_compare import VideoCompareNexusTools, VideoCompareSendNexusTools
from .regions_generator import RegionsGeneratorNexusTools
from .h3_region_references import H3RegionReferencesNexusTools
from .regions_assembler import RegionsAssemblerNexusTools
from .start_seconds import StartSecondsNexusTools
from .duration_seconds import DurationSecondsNexusTools
from .is_group_active import IsGroupActiveNexusTools
from .is_active_group_switch import IsActiveGroupSwitchNexusTools
from .load_separation_model import LoadSeparationModelNexusTools
from .load_diarization_models import DiarizationModelsLoaderNexusTools
from .speaker_diarization import SpeakerDiarizationNexusTools
from .load_voice_changer_model import VoiceChangerModelLoaderNexusTools
from .voice_changer import VoiceChangerContinueNexusTools, VoiceChangerNexusTools
from .audio_checkpoint import InternalAudioCheckpointNexusTools
from .speaker_output_capture import SpeakerOutputCaptureNexusTools
from .speaker_output_replay import SpeakerOutputReplayNexusTools

NODE_LIST = [
    SaveVideoNexusTools,
    SaveAudioNexusTools,
    PreviewAudioNexusTools,
    MixerNexusTools,
    LoadPresetNexusTools,
    FxLoaderNexusTools,
    VUMeterNexusTools,
    LoadAudioNexusTools,
    LoadVideoNexusTools,
    VideoFrameExtractorNexusTools,
    VideoCompareNexusTools,
    RegionsGeneratorNexusTools,
    H3RegionReferencesNexusTools,
    RegionsAssemblerNexusTools,
    StartSecondsNexusTools,
    DurationSecondsNexusTools,
    IsGroupActiveNexusTools,
    IsActiveGroupSwitchNexusTools,
    LoadSeparationModelNexusTools,
    DiarizationModelsLoaderNexusTools,
    SpeakerDiarizationNexusTools,
    VoiceChangerModelLoaderNexusTools,
    VoiceChangerNexusTools,
    InternalAudioCheckpointNexusTools,  # internal (is_dev_only): inserted into execution prompts only, never placed by users
    SpeakerOutputCaptureNexusTools,  # internal (is_dev_only): Continue checkpoint capture, execution prompts only
    SpeakerOutputReplayNexusTools,  # internal (is_dev_only): Continue checkpoint replay, execution prompts only
    SaveVideoContinueNexusTools,  # internal (is_dev_only): Save Video's Continue, execution prompts only
    PreviewAudioContinueNexusTools,  # internal (is_dev_only): Preview Audio's Continue, execution prompts only
    SaveAudioContinueNexusTools,  # internal (is_dev_only): Save Audio's Continue, execution prompts only
    MixerContinueNexusTools,  # internal (is_dev_only): the Mixer's Continue, execution prompts only
    VoiceChangerContinueNexusTools,  # internal (is_dev_only): the Voice Changer's Continue, execution prompts only
    VideoCompareSendNexusTools,  # internal (is_dev_only): Video Compare's Send A / Send B, execution prompts only
]
