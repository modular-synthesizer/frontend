import type { AudioModule } from "~/types/Index"
import type { Synthesizer } from "~/types/synthesizers/Synthesizer"
import type { ObjectId } from "../../../shared/data/ObjectId.type"
import type { HttpError } from "../../../shared/http/http"
import type { Result } from "../../../shared/results/result"
import type { ListStatus } from "../../core/data/ListStatus.type"
import type { LoadingState } from "../../core/data/Loading.type"
import { receiveLinks } from "../../core/processes/receiveLinks.process"
import { receiveModules } from "../../core/processes/receiveModules.process"
import { receiveResource } from "../../core/processes/receiveResource.process"
import { INITIAL_LOADING, loadingStatus } from "../../shared/Loading"
import type { GetSynthesizerFct } from "../api/getSynthesizer.http"
import type { ListModulesFct } from "../api/listModules.http"
import type { InstantiateModuleFct } from "./instantiate.adapter"

export type LoadTarget = {
  loading: { value: LoadingState }
  status: { value: ListStatus }
  synthesizer: { value: Synthesizer }
  modules: { value: AudioModule[] }
}

export type LinksSource = {
  fetch: () => Promise<Result<unknown[], HttpError>>
  plug: (links: readonly unknown[]) => Promise<void>
}

export type LoadProcessorsPort = () => Promise<Result<void, HttpError>>

export type LoadSynthesizerAdapterFct = (
  id: ObjectId,
  target: LoadTarget,
  instantiate: InstantiateModuleFct,
  links: LinksSource,
) => Promise<void>

export type LoadSynthesizerFactory = (
  getSynthesizer: GetSynthesizerFct,
  loadProcessors: LoadProcessorsPort,
  listModules: ListModulesFct,
) => LoadSynthesizerAdapterFct

export const makeLoadSynthesizer: LoadSynthesizerFactory = (getSynthesizer, loadProcessors, listModules) =>
  async (id, target, instantiate, links) => {
    const setLoading = (loading: LoadingState): void => {
      target.loading.value = loading
      target.status.value = loadingStatus(loading)
    }

    const loadSynthesizer = async (): Promise<void> => {
      const response = await getSynthesizer(id)
      if (response.ok) target.synthesizer.value = { ...response.orNull(), modules: [] }
      setLoading(receiveResource(target.loading.value, "synthesizer", response))
    }

    const loadModules = async (pendingLinks: Promise<Result<unknown[], HttpError>>): Promise<void> => {
      const [ processors, modules ] = await Promise.all([ loadProcessors(), listModules(id) ])
      const received = receiveModules(target.loading.value, modules, processors)
      setLoading(received.loading)
      if (received.instantiate) {
        const instances = await Promise.all(modules.or([]).map(module => instantiate(module)))
        target.modules.value = instances.flatMap(instance => instance.ok ? [ instance.orNull() ] : [])
        setLoading(receiveResource(target.loading.value, "modules", modules))
      }
      const response = await pendingLinks
      const linked = receiveLinks(target.loading.value, response)
      setLoading(linked.loading)
      if (!linked.plug) return
      await links.plug(response.or([]))
      setLoading(receiveResource(target.loading.value, "cables", response))
    }

    setLoading(INITIAL_LOADING)
    await Promise.all([ loadSynthesizer(), loadModules(links.fetch()) ])
  }