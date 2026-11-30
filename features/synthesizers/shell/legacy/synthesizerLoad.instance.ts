import { createModule } from "~/utils/factories/modules"
import { getSynthesizer } from "../api/getSynthesizer.http"
import { listGenerators } from "../api/listGenerators.http"
import { listModules } from "../api/listModules.http"
import { makeLoadSynthesizer } from "./synthesizerLoad.adapter"

export const loadSynthesizerAdapter = makeLoadSynthesizer(getSynthesizer, listGenerators, listModules, createModule)