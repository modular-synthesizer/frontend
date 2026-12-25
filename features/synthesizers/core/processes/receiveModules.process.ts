import type { Result } from "../../../shared/results/result"
import type { LoadingState } from "../data/Loading.type"
import type { HttpError } from "../../../shared/http/http"
import { receiveResource } from "./receiveResource.process"

export type ReceivedModules = { loading: LoadingState, instantiate: boolean }
export type ReceiveModulesFct = (
  state: LoadingState,
  modules: Result<unknown, HttpError>,
  processors: Result<unknown, HttpError>,
) => ReceivedModules

export const receiveModules: ReceiveModulesFct = (state, modules, processors) => {
  const instantiate = modules.ok && processors.ok
  const withProcessors = receiveResource(state, "processors", processors)
  const loading: LoadingState = instantiate ? withProcessors : { ...withProcessors, modules: "failed" }
  return { loading, instantiate }
}