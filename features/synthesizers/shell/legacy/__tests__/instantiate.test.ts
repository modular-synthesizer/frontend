// features/synthesizers/shell/legacy/__tests__/instantiate.test.ts
import { describe, expect, it, vi } from "vitest"
import { deepFreeze } from "../../../../shared/__tests__/utils/deepFreeze"
import { ko, ok, type Result } from "../../../../shared/results/result"
import type { VoicePlan } from "../../../core/data/VoicePlan.type"
import type { VoiceFailure, VoiceNodes } from "../../audio/voice.audio"
import type { ApiModule } from "../../dto/ApiModule.dto"
import { makeInstantiate, makeRelease } from "../instantiate.adapter"

// The value of the parameter is above its maximum, so that every test sees it clamped to 100.
const apiModule = (overrides: Partial<ApiModule> = {}): ApiModule => deepFreeze({
  id: "module.a", type: "VCO", category: "sources", slot: 5, rack: 2, slots: 3, voices: 3,
  nodes: [
    { id: "node.a", name: "osc", generator: "createSineOscillator" },
    { id: "node.b", name: "out", generator: "createGain" },
  ],
  links: [ { id: "link.a", from: { node: "osc", index: 0 }, to: { node: "out", index: 0 } } ],
  parameters: [ {
    id: "parameter.a", name: "pitch", field: "frequency", targets: [ "osc" ],
    value: 900, default: 50, minimum: 0, maximum: 100, step: 1, precision: 0, t: 7,
  } ],
  ports: [ { id: "port.a", name: "OUT", target: "out", index: 0, kind: "output" } ],
  controls: [ { id: "control.a", component: "Knob", payload: { target: "pitch" } } ],
  ...overrides,
})

const expectedPlan: VoicePlan = {
  nodes: [ { name: "osc", generator: "createSineOscillator" }, { name: "out", generator: "createGain" } ],
  parameters: [ { node: "osc", field: "frequency", value: 100 } ],
  links: [ { kind: "node", from: "osc", output: 0, to: "out", input: 0 } ],
}

const voiceNodes = (): VoiceNodes => ({ osc: {} as AudioNode, out: {} as AudioNode })

type CreatedVoice = Result<VoiceNodes, VoiceFailure>

const setup = (results: CreatedVoice[] = []) => {
  const create = vi.fn(async (_: VoicePlan): Promise<CreatedVoice> => results.shift() ?? ok(voiceNodes()))
  const destroy = vi.fn()
  const warn = vi.fn()
  const voices = { create, destroy }
  return { create, destroy, warn, instantiate: makeInstantiate(voices, warn), release: makeRelease(voices) }
}

const instantiated = async (overrides: Partial<ApiModule> = {}) => {
  const module = (await setup().instantiate(apiModule(overrides))).orNull()
  if (module === null) throw new Error("the module should have been instantiated")
  return module
}

describe("instantiate", () => {
  it("creates one channel for each voice, with its index and its own nodes", async () => {
    const nodes = [ voiceNodes(), voiceNodes(), voiceNodes() ]
    const result = await setup(nodes.map(created => ok(created))).instantiate(apiModule())
    const channels = result.orNull()?.channels ?? []
    expect(channels.map(({ index, used }) => ({ index, used })))
      .toEqual([ { index: 0, used: false }, { index: 1, used: false }, { index: 2, used: false } ])
    nodes.forEach((expected, index) => expect(channels[index]?.nodes).toBe(expected))
  })

  it("creates every voice with the plan of the module", async () => {
    const { create, instantiate } = setup()
    await instantiate(apiModule())
    expect(create.mock.calls).toEqual([ [ expectedPlan ], [ expectedPlan ], [ expectedPlan ] ])
  })

  it("places and sizes the module from its rack, slot and slots", async () => {
    expect(await instantiated()).toMatchObject({ x: 100, y: 800, width: 60, height: 400 })
  })

  it("indexes the parameters by name, with a clamped value and a reference to the module", async () => {
    const { create, instantiate } = setup()
    const module = (await instantiate(apiModule())).orNull()
    expect(Object.keys(module?.parameters ?? {})).toEqual([ "pitch" ])
    expect(module?.parameters.pitch?.mod).toBe(module)
    expect(module?.parameters.pitch?.value).toBe(100)
    expect(create.mock.calls[0]?.[0].parameters[0]?.value).toBe(100)
  })

  it("references the module in each port and each control", async () => {
    const module = await instantiated()
    expect(module.ports.map(({ id }) => id)).toEqual([ "port.a" ])
    expect(module.ports[0]?.mod).toBe(module)
    expect(module.controls.map(({ id }) => id)).toEqual([ "control.a" ])
    expect(module.controls[0]?.module).toBe(module)
  })

  it("keeps the description of the module, which is not deleted", async () => {
    expect(await instantiated()).toMatchObject({
      id: "module.a", type: "VCO", category: "sources", slot: 5, rack: 2, slots: 3, deleted: false,
    })
  })

  it("fails with a warning when a generator is unknown, without creating any voice", async () => {
    const { create, warn, instantiate } = setup()
    const nodes = [ { id: "node.a", name: "osc", generator: "whitenoise" } ]
    expect((await instantiate(apiModule({ nodes }))).error()).toBe("module.failed")
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn).toHaveBeenCalledWith(expect.stringMatching(/module\.a.*whitenoise/))
    expect(create).not.toHaveBeenCalled()
  })

  it("fails with a warning when a voice fails, and destroys the other ones", async () => {
    const first = voiceNodes()
    const last = voiceNodes()
    const { destroy, warn, instantiate } = setup([ ok(first), ko("voice.failed"), ok(last) ])
    expect((await instantiate(apiModule())).error()).toBe("module.failed")
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("module.a"))
    expect(destroy).toHaveBeenCalledTimes(2)
    expect(destroy.mock.calls[0]?.[0]).toBe(first)
    expect(destroy.mock.calls[1]?.[0]).toBe(last)
  })

  it("warns once about an ignored link whatever the number of voices, and keeps the module", async () => {
    const { warn, instantiate } = setup()
    const links = [ { id: "link.a", from: { node: "missing", index: 0 }, to: { node: "out", index: 0 } } ]
    expect((await instantiate(apiModule({ links }))).ok).toBe(true)
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("missing -> out"))
  })
})

describe("release", () => {
  it("destroys the nodes of every channel", async () => {
    const { destroy, release } = setup()
    const module = await instantiated()
    release(module)
    expect(destroy).toHaveBeenCalledTimes(3)
    module.channels.forEach(({ nodes }, index) => expect(destroy.mock.calls[index]?.[0]).toBe(nodes))
  })
})