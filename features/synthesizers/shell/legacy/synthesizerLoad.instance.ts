import { loadProcessors } from "../audio/processors.audio"
import { getSynthesizer } from "../api/getSynthesizer.http"
import { listModules } from "../api/listModules.http"
import { makeLoadSynthesizer, type LoadProcessorsPort } from "./synthesizerLoad.adapter"

const loadPageProcessors: LoadProcessorsPort = () =>
  loadProcessors(useAudio().context, useRuntimeConfig().public.processors_url)

export const loadSynthesizerAdapter = makeLoadSynthesizer(getSynthesizer, loadPageProcessors, listModules)
