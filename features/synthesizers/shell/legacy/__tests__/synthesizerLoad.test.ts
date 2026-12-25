import { describe, expect, it, vi } from "vitest"
import type { AudioModule } from "~/types/Index"
import type { Synthesizer } from "~/types/synthesizers/Synthesizer"
import { ko, ok, type Result } from "../../../../shared/results/result"
import type { HttpError } from "../../../../shared/http/http"
import { toObjectId } from "../../../../shared/data/ObjectId.type"
import type { LoadingState } from "../../../core/data/Loading.type"
import { INITIAL_LOADING } from "../../../shared/Loading"
import type { ApiModule } from "../../dto/ApiModule.dto"
import type { ApiSynthesizerDetails } from "../../dto/ApiSynthesizer.dto"
import type { InstantiateModuleFct } from "../instantiate.adapter"
import { makeLoadSynthesizer, type LoadTarget } from "../synthesizerLoad.adapter"

const error: HttpError = { status: 500, key: "unknown", message: "unknown" }

const details: ApiSynthesizerDetails = { id: "synth.a", name: "synth", members: [], x: 0, y: 10, scale: 1, voices: 8 }
const toApiModule = (id: string): ApiModule => ({
  id, type: "VCO", category: "sources", slot: 0, rack: 0, slots: 4, voices: 8,
  nodes: [], links: [], parameters: [], ports: [], controls: []
})
const first = toApiModule("module.a")
const second = toApiModule("module.b")
const link = { id: "link.a" }

const ALL_LOADED: LoadingState = { synthesizer: "loaded", processors: "loaded", modules: "loaded", cables: "loaded" }
const ALL_FAILED: LoadingState = { synthesizer: "failed", processors: "failed", modules: "failed", cables: "failed" }

type Responses = {
  synthesizer: Result<ApiSynthesizerDetails, HttpError>
  processors: Result<void, HttpError>
  modules: Result<ApiModule[], HttpError>
  links: Result<unknown[], HttpError>
}

const defaultInstantiate: InstantiateModuleFct = async module => ok({ id: module.id } as AudioModule)

function setup(overrides: Partial<Responses> = {}, instantiateFct: InstantiateModuleFct = defaultInstantiate) {
  const responses: Responses = {
    synthesizer: ok(details), processors: ok(undefined), modules: ok([ first, second ]), links: ok([ link ]),
    ...overrides
  }
  const empty = { id: "", name: "", members: [], x: 0, y: 0, scale: 1, voices: 1, modules: [] } as Synthesizer
  const target: LoadTarget = {
    loading: { value: ALL_FAILED },
    status: { value: "failed" },
    synthesizer: { value: empty },
    modules: { value: [] },
  }
  const getSynthesizer = vi.fn(async () => responses.synthesizer)
  const loadProcessors = vi.fn(async () => responses.processors)
  const listModules = vi.fn(async () => responses.modules)
  const fetch = vi.fn(async () => responses.links)
  const plug = vi.fn(async () => {})
  const instantiate = vi.fn(instantiateFct)
  const adapter = makeLoadSynthesizer(getSynthesizer, loadProcessors, listModules)
  const load = () => adapter(toObjectId("synth.a"), target, instantiate, { fetch, plug })
  return { target, empty, load, getSynthesizer, loadProcessors, listModules, fetch, plug, instantiate }
}

describe("loadSynthesizer", () => {
  it("stores everything and marks every resource as loaded when all the reads succeed", async () => {
    const { target, load, plug } = setup()
    await load()
    expect(target.synthesizer.value).toEqual({ ...details, modules: [] })
    expect(target.modules.value).toEqual([ { id: "module.a" }, { id: "module.b" } ])
    expect(plug).toHaveBeenCalledTimes(1)
    expect(plug).toHaveBeenCalledWith([ link ])
    expect(target.loading.value).toEqual(ALL_LOADED)
    expect(target.status.value).toBe("loaded")
  })
  it("calls each read once, with the identifier of the synthesizer when needed", async () => {
    const { load, getSynthesizer, loadProcessors, listModules, fetch } = setup()
    await load()
    expect(getSynthesizer.mock.calls).toEqual([ [ "synth.a" ] ])
    expect(loadProcessors.mock.calls).toEqual([ [] ])
    expect(listModules.mock.calls).toEqual([ [ "synth.a" ] ])
    expect(fetch).toHaveBeenCalledTimes(1)
  })
  it("instantiates each module, and gives nothing else", async () => {
    const { load, instantiate } = setup()
    await load()
    expect(instantiate.mock.calls).toEqual([ [ first ], [ second ] ])
  })
  it("does not store a failed synthesizer, but still instantiates the modules", async () => {
    const { target, empty, load, instantiate } = setup({ synthesizer: ko(error) })
    await load()
    expect(target.synthesizer.value).toBe(empty)
    expect(instantiate).toHaveBeenCalledTimes(2)
    expect(target.loading.value).toEqual({ ...ALL_LOADED, synthesizer: "failed" })
    expect(target.status.value).toBe("failed")
  })
  it("neither instantiates nor plugs anything when the processors fail", async () => {
    const { target, load, instantiate, plug } = setup({ processors: ko(error) })
    await load()
    expect(instantiate).not.toHaveBeenCalled()
    expect(plug).not.toHaveBeenCalled()
    expect(target.loading.value).toEqual({ synthesizer: "loaded", processors: "failed", modules: "failed", cables: "failed" })
  })
  it("neither instantiates nor plugs anything when the modules fail", async () => {
    const { target, load, instantiate, plug } = setup({ modules: ko(error) })
    await load()
    expect(instantiate).not.toHaveBeenCalled()
    expect(plug).not.toHaveBeenCalled()
    expect(target.loading.value).toEqual({ synthesizer: "loaded", processors: "loaded", modules: "failed", cables: "failed" })
  })
  it("instantiates the modules but does not plug anything when the links fail", async () => {
    const { target, load, instantiate, plug } = setup({ links: ko(error) })
    await load()
    expect(instantiate).toHaveBeenCalledTimes(2)
    expect(plug).not.toHaveBeenCalled()
    expect(target.loading.value).toEqual({ ...ALL_LOADED, cables: "failed" })
  })
  it("resets a previous failed state and starts the reads in parallel, before any response", async () => {
    const { target, load, loadProcessors, listModules } = setup()
    const loading = load()
    expect(loadProcessors).toHaveBeenCalledTimes(1)
    expect(listModules).toHaveBeenCalledTimes(1)
    expect(target.loading.value).toEqual(INITIAL_LOADING)
    expect(target.status.value).toBe("loading")
    await loading
  })
  it("leaves a failed module out, keeps the other ones and plugs the cables", async () => {
    const { target, load, plug } = setup({}, async module =>
      module.id === first.id ? ko("module.failed") : defaultInstantiate(module))
    await load()
    expect(target.modules.value).toEqual([ { id: "module.b" } ])
    expect(plug).toHaveBeenCalledTimes(1)
    expect(target.loading.value).toEqual(ALL_LOADED)
    expect(target.status.value).toBe("loaded")
  })
})