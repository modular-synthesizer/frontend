import type { AudioModule } from "~/types/Index"
import { ko } from "../../../shared/results/result"
import type { InstantiateModuleFct, ReleaseModuleFct } from "./instantiate.adapter"

export type ModulesSession = { instantiate: InstantiateModuleFct, dispose: () => void }

export type ModulesSessionFactory = (instantiate: InstantiateModuleFct, release: ReleaseModuleFct) => ModulesSession

export const makeModulesSession: ModulesSessionFactory = (instantiateModule, release) => {
  let alive: AudioModule[] = []
  let disposed = false

  const instantiate: InstantiateModuleFct = async details => {
    const result = await instantiateModule(details)
    if (!result.ok) return result
    const module = result.orNull()
    // The session may have been disposed while the module was being created.
    if (disposed) {
      release(module)
      return ko("session.disposed")
    }
    alive.push(module)
    return result
  }

  const dispose = (): void => {
    disposed = true
    const released = alive
    alive = []
    released.forEach(module => release(module))
  }

  return { instantiate, dispose }
}