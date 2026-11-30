import type { ObjectId } from "../../../shared/data/ObjectId.type"
import { parseModules, type ApiModule } from "../dto/ApiModule.dto"
import type { HttpError, HttpRequest } from "../../../shared/http/http"
import type { Result } from "../../../shared/results/result"
import { get } from "../../../shared/http/nuxt.http"

export type ListModulesFct = (synthesizerId: ObjectId) => Promise<Result<ApiModule[], HttpError>>
export const makeListModules = (get: HttpRequest): ListModulesFct => async synthesizerId =>
  (await get("/proxy/modules", { synthesizer_id: synthesizerId })).flatMap(parseModules)

export const listModules = makeListModules(get)