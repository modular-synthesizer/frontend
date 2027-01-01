import { describe, expect, it, vi } from "vitest"
import type { AudioModule } from "~/types/Index"
import { toObjectId } from "../../../../shared/data/ObjectId.type"
import type { RunEffectFct } from "../../../../shared/facts"
import type { HttpError } from "../../../../shared/http/http"
import { ko, ok, type Result } from "../../../../shared/results/result"
import type { CatalogEntry } from "../../../core/data/Catalog.type"
import type { SynthesizersEffect } from "../../../core/data/Effect.type"
import type { CreateModuleFct } from "../../api/createModule.http"
import type { ApiModule } from "../../dto/ApiModule.dto"
import { makeAddModule } from "../addModule.adapter"
import type { InstantiateModuleFct } from "../instantiate.adapter"

const synthesizerId = toObjectId("synth.a")
const entry: CatalogEntry = { id: toObjectId("blueprint.vco"), name: "VCO", category: "sources" }
const created: ApiModule = {
  id: "module.new", type: "VCO", category: "sources", slot: 12, rack: 0, slots: 4, voices: 8,
  nodes: [], links: [], parameters: [], ports: [], controls: []
}

const toInstance = ({ id, slot, rack }: Pick<ApiModule, "id" | "slot" | "rack">) => ({ id, slot, rack }) as AudioModule
const existing = toInstance({ id: "module.old", slot: 0, rack: 0 })
const added = toInstance({ id: "module.new", slot: 12, rack: 0 })

type Overrides = { response?: Result<ApiModule, HttpError>, instantiate?: InstantiateModuleFct }

function setup({ response = ok(created), instantiate: instantiateFct = async module => ok(toInstance(module)) }: Overrides = {}) {
  const modules = { value: [ existing ] }
  const create = vi.fn<CreateModuleFct>(async () => response)
  const run = vi.fn<RunEffectFct<SynthesizersEffect>>(async () => {})
  const instantiate = vi.fn(instantiateFct)
  const add = () => makeAddModule(create, run)(synthesizerId, entry, modules, instantiate)
  return { modules, create, run, instantiate, add }
}

describe("addModule", () => {
  it("requests the creation of the entry in the synthesizer, once", async () => {
    const { add, create } = setup()
    await add()
    expect(create.mock.calls).toEqual([ [ { blueprintId: entry.id, synthesizerId } ] ])
  })

  it("adds the module at the end of the list, at the place returned by the API", async () => {
    const { add, modules, instantiate, run } = setup()
    expect(await add()).toBe("added")
    expect(modules.value).toEqual([ existing, added ])
    expect(instantiate.mock.calls).toEqual([ [ created ] ])
    expect(run).not.toHaveBeenCalled()
  })

  it("is failed without instantiating anything when the creation is refused", async () => {
    const { add, modules, instantiate, run } = setup({ response: ko({ status: 403, key: "auth_token", message: "forbidden" }) })
    expect(await add()).toBe("failed")
    expect(instantiate).not.toHaveBeenCalled()
    expect(modules.value).toEqual([ existing ])
    expect(run).not.toHaveBeenCalled()
  })

  it("is failed and deletes the created module when it cannot be instantiated", async () => {
    const { add, modules, run } = setup({ instantiate: async () => ko("module.failed") })
    expect(await add()).toBe("failed")
    expect(run.mock.calls.map(([ effect ]) => effect)).toEqual([ { type: "synthesizers.module.delete", id: "module.new" } ])
    expect(modules.value).toEqual([ existing ])
  })

  it("is cancelled without deleting the module when the session is disposed", async () => {
    const { add, modules, run } = setup({ instantiate: async () => ko("session.disposed") })
    expect(await add()).toBe("cancelled")
    expect(run).not.toHaveBeenCalled()
    expect(modules.value).toEqual([ existing ])
  })

  it("keeps the modules of a list replaced during the creation", async () => {
    const other = toInstance({ id: "module.other", slot: 4, rack: 0 })
    const { add, modules } = setup()
    const adding = add()
    modules.value = [ existing, other ]
    await adding
    expect(modules.value).toEqual([ existing, other, added ])
  })
})