import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { GeneratorName } from "../../data/GeneratorName.type"
import { GENERATORS } from "../generators"

const NATIVE_NODES = [
  "AnalyserNode",
  "BiquadFilterNode",
  "ConstantSourceNode",
  "DelayNode",
  "GainNode",
  "MediaStreamAudioSourceNode",
  "OscillatorNode",
]

const context = { destination: { node: "destination" } } as unknown as AudioContext

// The audio nodes do not exist in jsdom: each fake node exposes what its constructor received.
const fakeNativeNode = (node: string) => class {
  public readonly node = node
  public constructor(public readonly context: unknown, public readonly options?: unknown) { }
}

class FakeWorkletNode {
  public readonly node = "AudioWorkletNode"
  public constructor(
    public readonly context: unknown,
    public readonly processor: string,
    public readonly options?: unknown,
  ) { }
}

beforeEach(() => {
  NATIVE_NODES.forEach(node => vi.stubGlobal(node, fakeNativeNode(node)))
  vi.stubGlobal("AudioWorkletNode", FakeWorkletNode)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe("GENERATORS", () => {
  it.each<[ GeneratorName, string, object | undefined ]>([
    [ "createGain", "GainNode", undefined ],
    [ "createMutedGain", "GainNode", { gain: 0 } ],
    [ "createMitigator", "GainNode", { gain: 0.01 } ],
    [ "millicentMitigator", "GainNode", { gain: 0.001 } ],
    [ "createVoltPerOctave", "GainNode", { gain: 1200 } ],
    [ "createDelay", "DelayNode", undefined ],
    [ "createAnalyser", "AnalyserNode", undefined ],
    [ "createConstantSource", "ConstantSourceNode", { offset: 0 } ],
    [ "lowpassBiquad", "BiquadFilterNode", { type: "lowpass" } ],
    [ "highpassBiquad", "BiquadFilterNode", { type: "highpass" } ],
    [ "bandpassBiquad", "BiquadFilterNode", { type: "bandpass" } ],
    [ "createSineOscillator", "OscillatorNode", { type: "sine" } ],
    [ "createSquareOscillator", "OscillatorNode", { type: "square" } ],
    [ "createSawtoothOscillator", "OscillatorNode", { type: "sawtooth" } ],
    [ "createTriangleOscillator", "OscillatorNode", { type: "triangle" } ],
    [ "pilotedSineOscillator", "OscillatorNode", { type: "sine", frequency: 0 } ],
    [ "pilotedSquareOscillator", "OscillatorNode", { type: "square", frequency: 0 } ],
    [ "pilotedSawtoothOscillator", "OscillatorNode", { type: "sawtooth", frequency: 0 } ],
    [ "pilotedTriangleOscillator", "OscillatorNode", { type: "triangle", frequency: 0 } ],
  ])("%s creates a %s with the correct options", (name, node, options) => {
    expect(GENERATORS[name](context)).toEqual({ node, context, options })
  })

  it.each<[ GeneratorName, string, object | undefined ]>([
    [ "bitcrusher", "bitcrusher", undefined ],
    [ "envelope", "adsr", undefined ],
    [ "gate", "trig2gate", { numberOfInputs: 1, numberOfOutputs: 1 } ],
    [ "pulse", "pulse", { numberOfOutputs: 1 } ],
    [ "clock", "clock", { numberOfInputs: 1, numberOfOutputs: 3 } ],
    [ "sequencer", "sequencer", { numberOfInputs: 3, numberOfOutputs: 8 } ],
  ])("%s creates a worklet running the %s processor", (name, processor, options) => {
    expect(GENERATORS[name](context)).toEqual({ node: "AudioWorkletNode", context, processor, options })
  })

  it("createOutput returns the destination of the context", () => {
    expect(GENERATORS.createOutput(context)).toBe(context.destination)
  })

  it("createMicrophone creates a source from the stream of the microphone", async () => {
    const mediaStream = { id: "stream" }
    const getUserMedia = vi.fn(async () => mediaStream)
    vi.stubGlobal("navigator", { mediaDevices: { getUserMedia } })
    expect(await GENERATORS.createMicrophone(context))
      .toEqual({ node: "MediaStreamAudioSourceNode", context, options: { mediaStream } })
    expect(getUserMedia.mock.calls).toEqual([ [ { audio: true } ] ])
  })

  it("createMicrophone creates a gain when the media devices are not available", async () => {
    vi.stubGlobal("navigator", {})
    expect(await GENERATORS.createMicrophone(context)).toEqual({ node: "GainNode", context })
  })
})
