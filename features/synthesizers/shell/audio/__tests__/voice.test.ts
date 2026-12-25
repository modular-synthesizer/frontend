import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { Generator, GeneratorRegistry } from "../../../../shared/audio/generators"
import type { GeneratorName } from "../../../../shared/data/GeneratorName.type"
import type { VoicePlan } from "../../../core/data/VoicePlan.type"
import { makeVoiceAudio, type VoiceNodes } from "../voice.audio"

// The audio nodes do not exist in jsdom.
class FakeNode {
  public readonly gain = { setValueAtTime: vi.fn() }
  public readonly connect = vi.fn()
  public readonly disconnect = vi.fn()
}

class FakeSource extends FakeNode {
  public readonly start = vi.fn()
  public readonly stop = vi.fn()
}

class FakeWorkletNode { }

const context = { currentTime: 12 } as AudioContext

const asNodes = (nodes: Record<string, FakeNode>) => nodes as unknown as VoiceNodes

const returning = (node: FakeNode): Generator => () => node as unknown as AudioNode

const failing = () => { throw new Error("failure") }

const setup = (generators: Partial<Record<GeneratorName, Generator>> = {}) => {
  const warn = vi.fn()
  return { warn, ...makeVoiceAudio(() => context, generators as GeneratorRegistry, warn) }
}

// Every plan holds a source named "osc" followed by a gain named "amp".
const plan = (overrides: Partial<VoicePlan> = {}): VoicePlan => ({
  nodes: [ { name: "osc", generator: "createSineOscillator" }, { name: "amp", generator: "createGain" } ],
  parameters: [],
  links: [],
  ...overrides,
})

const setupVoice = () => {
  const osc = new FakeSource()
  const amp = new FakeNode()
  return { osc, amp, ...setup({ createSineOscillator: returning(osc), createGain: returning(amp) }) }
}

beforeEach(() => {
  vi.stubGlobal("AudioScheduledSourceNode", FakeSource)
  vi.stubGlobal("AudioWorkletNode", FakeWorkletNode)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe("makeVoiceAudio", () => {
  describe("create", () => {
    it("returns the nodes under their names, each generator receiving the context", async () => {
      const osc = new FakeSource()
      const amp = new FakeNode()
      const createSineOscillator = vi.fn(returning(osc))
      const createGain = vi.fn(returning(amp))
      const nodes = (await setup({ createSineOscillator, createGain }).create(plan())).orNull()
      expect(Object.keys(nodes ?? {})).toEqual([ "osc", "amp" ])
      expect(nodes?.osc).toBe(osc)
      expect(nodes?.amp).toBe(amp)
      expect(createSineOscillator.mock.calls).toEqual([ [ context ] ])
      expect(createGain.mock.calls).toEqual([ [ context ] ])
    })

    it("starts a source once, and leaves the other nodes alone", async () => {
      const { osc, amp, create } = setupVoice()
      const start = vi.fn()
      Object.assign(amp, { start })
      await create(plan())
      expect(osc.start).toHaveBeenCalledTimes(1)
      expect(start).not.toHaveBeenCalled()
    })

    it("applies the values of the parameters at the current time", async () => {
      const { osc, amp, create } = setupVoice()
      await create(plan({
        parameters: [ { node: "osc", field: "gain", value: 0.2 }, { node: "amp", field: "gain", value: 0.5 } ],
      }))
      expect(osc.gain.setValueAtTime.mock.calls).toEqual([ [ 0.2, 12 ] ])
      expect(amp.gain.setValueAtTime.mock.calls).toEqual([ [ 0.5, 12 ] ])
    })

    it("ignores a parameter whose field is missing, and applies the following ones", async () => {
      const { amp, create } = setupVoice()
      const result = await create(plan({
        parameters: [ { node: "osc", field: "missing", value: 0.2 }, { node: "amp", field: "gain", value: 0.5 } ],
      }))
      expect(result.ok).toBe(true)
      expect(amp.gain.setValueAtTime.mock.calls).toEqual([ [ 0.5, 12 ] ])
    })

    it("connects a link to a node, forwarding both indexes", async () => {
      const { osc, amp, create } = setupVoice()
      await create(plan({ links: [ { kind: "node", from: "osc", output: 1, to: "amp", input: 2 } ] }))
      expect(osc.connect).toHaveBeenCalledTimes(1)
      expect(osc.connect.mock.calls[0]?.[0]).toBe(amp)
      expect(osc.connect.mock.calls[0]?.slice(1)).toEqual([ 1, 2 ])
    })

    it("connects a link to a parameter, forwarding the output", async () => {
      const { osc, amp, create } = setupVoice()
      await create(plan({ links: [ { kind: "param", from: "osc", output: 1, to: "amp", field: "gain" } ] }))
      expect(osc.connect).toHaveBeenCalledTimes(1)
      expect(osc.connect.mock.calls[0]?.[0]).toBe(amp.gain)
      expect(osc.connect.mock.calls[0]?.slice(1)).toEqual([ 1 ])
    })

    it("warns about a connection that throws, and connects the following links", async () => {
      const { osc, create, warn } = setupVoice()
      osc.connect.mockImplementationOnce(failing)
      const result = await create(plan({
        links: [
          { kind: "node", from: "osc", output: 9, to: "amp", input: 0 },
          { kind: "node", from: "osc", output: 0, to: "amp", input: 0 },
        ],
      }))
      expect(result.ok).toBe(true)
      expect(warn).toHaveBeenCalledTimes(1)
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("osc -> amp"))
      expect(osc.connect).toHaveBeenCalledTimes(2)
    })

    it("warns about a link to a missing field, without connecting anything", async () => {
      const { osc, create, warn } = setupVoice()
      const result = await create(plan({
        links: [ { kind: "param", from: "osc", output: 0, to: "amp", field: "missing" } ],
      }))
      expect(result.ok).toBe(true)
      expect(warn).toHaveBeenCalledTimes(1)
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("missing"))
      expect(osc.connect).not.toHaveBeenCalled()
    })

    it("waits for an asynchronous generator", async () => {
      const osc = new FakeSource()
      const { create } = setup({
        createSineOscillator: async () => osc as unknown as AudioNode,
        createGain: returning(new FakeNode()),
      })
      expect((await create(plan())).orNull()?.osc).toBe(osc)
      expect(osc.start).toHaveBeenCalledTimes(1)
    })

    it("fails when a generator throws, and releases the nodes already created", async () => {
      const osc = new FakeSource()
      const { create } = setup({ createSineOscillator: returning(osc), createGain: failing })
      expect((await create(plan())).error()).toBe("voice.failed")
      expect(osc.stop).toHaveBeenCalledTimes(1)
      expect(osc.disconnect).toHaveBeenCalledTimes(1)
    })

    it("fails without rejecting when a generator rejects", async () => {
      const { create } = setup({
        createSineOscillator: returning(new FakeSource()),
        createGain: () => Promise.reject(new Error("failure")),
      })
      expect((await create(plan())).error()).toBe("voice.failed")
    })

    it("fails when a parameter cannot be applied, and releases the nodes", async () => {
      const { osc, amp, create } = setupVoice()
      amp.gain.setValueAtTime.mockImplementation(failing)
      const result = await create(plan({ parameters: [ { node: "amp", field: "gain", value: 0.5 } ] }))
      expect(result.error()).toBe("voice.failed")
      expect(osc.stop).toHaveBeenCalledTimes(1)
      expect(osc.disconnect).toHaveBeenCalledTimes(1)
      expect(amp.disconnect).toHaveBeenCalledTimes(1)
    })
  })

  describe("destroy", () => {
    it("stops the sources", () => {
      const osc = new FakeSource()
      const lfo = new FakeSource()
      setup().destroy(asNodes({ osc, amp: new FakeNode(), lfo }))
      expect(osc.stop).toHaveBeenCalledTimes(1)
      expect(lfo.stop).toHaveBeenCalledTimes(1)
    })

    it("disconnects every node", () => {
      const osc = new FakeSource()
      const amp = new FakeNode()
      setup().destroy(asNodes({ osc, amp }))
      expect(osc.disconnect).toHaveBeenCalledTimes(1)
      expect(amp.disconnect).toHaveBeenCalledTimes(1)
    })

    it("releases every node even when a source cannot be stopped", () => {
      const osc = new FakeSource()
      const lfo = new FakeSource()
      osc.stop.mockImplementation(failing)
      setup().destroy(asNodes({ osc, lfo }))
      expect(osc.disconnect).toHaveBeenCalledTimes(1)
      expect(lfo.stop).toHaveBeenCalledTimes(1)
      expect(lfo.disconnect).toHaveBeenCalledTimes(1)
    })
  })
})