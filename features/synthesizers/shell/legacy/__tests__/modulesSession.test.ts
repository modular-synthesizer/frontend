import { describe, expect, it, vi } from "vitest"
import type { AudioModule } from "~/types/Index"
import { ko, ok, type Result } from "../../../../shared/results/result"
import type { ApiModule } from "../../dto/ApiModule.dto"
import type { InstantiateModuleFct } from "../instantiate.adapter"
import { makeModulesSession } from "../modulesSession.adapter"
import type { InstantiationFailure } from "../../../core/data/ModuleAddition.type"

const toApiModule = (id: string): ApiModule => ({
  id, type: "VCO", category: "sources", slot: 0, rack: 0, slots: 4, voices: 8,
  nodes: [], links: [], parameters: [], ports: [], controls: []
})
const toAudioModule = (id: string): AudioModule => ({ id } as AudioModule)

const details = toApiModule("module.a")

const defaultInstantiate: InstantiateModuleFct = async ({ id }) => ok(toAudioModule(id))

const setup = (instantiateFct: InstantiateModuleFct = defaultInstantiate) => {
  const instantiateModule = vi.fn(instantiateFct)
  const release = vi.fn()
  return { instantiateModule, release, ...makeModulesSession(instantiateModule, release) }
}

describe("modulesSession", () => {
  it("returns a created module untouched, without releasing it", async () => {
    const created = ok<AudioModule, InstantiationFailure>(toAudioModule("module.a"))
    const { instantiate, instantiateModule, release } = setup(async () => created)
    expect(await instantiate(details)).toBe(created)
    expect(instantiateModule.mock.calls).toEqual([ [ details ] ])
    expect(release).not.toHaveBeenCalled()
  })

  it("returns a failure untouched, and has nothing to release", async () => {
    const failure = ko<AudioModule, InstantiationFailure>("module.failed")
    const { instantiate, dispose, release } = setup(async () => failure)
    expect(await instantiate(details)).toBe(failure)
    dispose()
    expect(release).not.toHaveBeenCalled()
  })

  it("releases every created module when it is disposed", async () => {
    const { instantiate, dispose, release } = setup()
    const first = (await instantiate(details)).orNull()
    const second = (await instantiate(toApiModule("module.b"))).orNull()
    dispose()
    expect(release).toHaveBeenCalledTimes(2)
    expect(release.mock.calls[0]?.[0]).toBe(first)
    expect(release.mock.calls[1]?.[0]).toBe(second)
  })

  it("releases a module whose creation ends after the disposal, and reports the disposal", async () => {
    const module = toAudioModule("module.a")
    let finish: (result: Result<AudioModule, InstantiationFailure>) => void = () => {}
    const { instantiate, dispose, release } = setup(() => new Promise(resolve => { finish = resolve }))
    const pending = instantiate(details)
    dispose()
    expect(release).not.toHaveBeenCalled()
    finish(ok(module))
    expect((await pending).error()).toBe("session.disposed")
    expect(release).toHaveBeenCalledTimes(1)
    expect(release.mock.calls[0]?.[0]).toBe(module)
  })

  it("keeps the failure of a module whose creation fails after the disposal", async () => {
    let finish: (result: Result<AudioModule, InstantiationFailure>) => void = () => {}
    const { instantiate, dispose, release } = setup(() => new Promise(resolve => { finish = resolve }))
    const pending = instantiate(details)
    dispose()
    finish(ko("module.failed"))
    expect((await pending).error()).toBe("module.failed")
    expect(release).not.toHaveBeenCalled()
  })

  it("releases nothing more when it is disposed twice", async () => {
    const { instantiate, dispose, release } = setup()
    await instantiate(details)
    dispose()
    dispose()
    expect(release).toHaveBeenCalledTimes(1)
  })
})