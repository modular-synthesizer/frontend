import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { extractAudioParam } from "../param.audio"

class FakeWorkletNode {
  public constructor(public readonly parameters: ReadonlyMap<string, unknown>) { }
}

const param = { value: 440 } as AudioParam
const nativeNode = { frequency: param } as unknown as AudioNode
const workletNode = new FakeWorkletNode(new Map([ [ "frequency", param ] ])) as unknown as AudioNode

beforeEach(() => {
  vi.stubGlobal("AudioWorkletNode", FakeWorkletNode)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe("extractAudioParam", () => {
  it("returns the field of a native node", () => {
    expect(extractAudioParam(nativeNode, "frequency")).toBe(param)
  })
  it("reads the parameters of a worklet node", () => {
    expect(extractAudioParam(workletNode, "frequency")).toBe(param)
  })
  it("returns undefined for a missing field, whatever the kind of node", () => {
    expect(extractAudioParam(nativeNode, "missing")).toBeUndefined()
    expect(extractAudioParam(workletNode, "missing")).toBeUndefined()
  })
})