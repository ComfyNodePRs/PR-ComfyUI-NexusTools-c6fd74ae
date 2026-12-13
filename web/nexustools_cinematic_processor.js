// The cinematic effects' AudioWorklet processors (one module for all of them): "nexustools-<effect>" around the DSP classes of
// web/nexustools_cinematic_dsp.js, through the shared skeleton (web/nexustools_fx_worklet.js). Space and Reverse Reverb are native nodes
// (web/nexustools_fx_chain.js). Imported anywhere else than an AudioWorkletGlobalScope, it registers nothing.
import { registerFxProcessor } from "./nexustools_fx_worklet.js";
import { CINEMATIC_RANGES, DeviceDsp, EchoDsp, ModulationDsp, NoiseDsp, PerspectiveDsp, PitchShiftDsp, RadioEventsDsp, SignalDsp, ToneDsp } from "./nexustools_cinematic_dsp.js";

export const CINEMATIC_PROCESSORS = { tone: ToneDsp, device: DeviceDsp, noise: NoiseDsp, signal: SignalDsp, radio_events: RadioEventsDsp, echo: EchoDsp,
	modulation: ModulationDsp, pitch_shift: PitchShiftDsp, perspective: PerspectiveDsp };
export const processorName = (effect) => `nexustools-${effect.replaceAll("_", "-")}`;

for (const [effect, Dsp] of Object.entries(CINEMATIC_PROCESSORS))
	registerFxProcessor(processorName(effect), Object.entries(CINEMATIC_RANGES[effect]).map(([name, [minValue, maxValue]]) => ({ name, defaultValue: minValue, minValue, maxValue })), Dsp);
