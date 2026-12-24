import type { GeneratorName } from "../data/GeneratorName.type"

export type Generator = (context: AudioContext) => AudioNode | Promise<AudioNode>

export type GeneratorRegistry = Readonly<Record<GeneratorName, Generator>>

const gain = (options?: GainOptions): Generator =>
  context => new GainNode(context, options)

const biquad = (type: BiquadFilterType): Generator =>
  context => new BiquadFilterNode(context, { type })

const oscillator = (type: OscillatorType): Generator =>
  context => new OscillatorNode(context, { type })

// The frequency of a piloted oscillator only comes from the signals plugged into it.
const pilotedOscillator = (type: OscillatorType): Generator =>
  context => new OscillatorNode(context, { type, frequency: 0 })

const worklet = (processor: string, options?: AudioWorkletNodeOptions): Generator =>
  context => new AudioWorkletNode(context, processor, options)

const microphone: Generator = async context => {
  // Browsers only expose the media devices in secure contexts (HTTPS or localhost).
  if (!navigator.mediaDevices) return new GainNode(context)
  const mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true })
  return new MediaStreamAudioSourceNode(context, { mediaStream })
}

export const GENERATORS: GeneratorRegistry = {
  bandpassBiquad: biquad("bandpass"),
  bitcrusher: worklet("bitcrusher"),
  clock: worklet("clock", { numberOfInputs: 1, numberOfOutputs: 3 }),
  createAnalyser: context => new AnalyserNode(context),
  createConstantSource: context => new ConstantSourceNode(context, { offset: 0 }),
  createDelay: context => new DelayNode(context),
  createGain: gain(),
  createMicrophone: microphone,
  createMitigator: gain({ gain: 0.01 }),
  createMutedGain: gain({ gain: 0 }),
  createOutput: context => context.destination,
  createSawtoothOscillator: oscillator("sawtooth"),
  createSineOscillator: oscillator("sine"),
  createSquareOscillator: oscillator("square"),
  createTriangleOscillator: oscillator("triangle"),
  createVoltPerOctave: gain({ gain: 1200 }),
  envelope: worklet("adsr"),
  gate: worklet("trig2gate", { numberOfInputs: 1, numberOfOutputs: 1 }),
  highpassBiquad: biquad("highpass"),
  lowpassBiquad: biquad("lowpass"),
  millicentMitigator: gain({ gain: 0.001 }),
  pilotedSawtoothOscillator: pilotedOscillator("sawtooth"),
  pilotedSineOscillator: pilotedOscillator("sine"),
  pilotedSquareOscillator: pilotedOscillator("square"),
  pilotedTriangleOscillator: pilotedOscillator("triangle"),
  pulse: worklet("pulse", { numberOfOutputs: 1 }),
  sequencer: worklet("sequencer", { numberOfInputs: 3, numberOfOutputs: 8 }),
}
