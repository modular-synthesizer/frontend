import type { ObjectId } from "../../../shared/data/ObjectId.type"
import type { Result } from "../../../shared/results/result"
import { parseModule, type ApiModule } from "../dto/ApiModule.dto"
import type { HttpError, HttpRequest } from "../../../shared/http/http"

export type ModuleRequest = { blueprintId: ObjectId, synthesizerId: ObjectId }

export type CreateModuleFct = (request: ModuleRequest) => Promise<Result<ApiModule, HttpError>>

export type CreateModuleFactory = (post: HttpRequest) => CreateModuleFct

export const makeCreateModule: CreateModuleFactory = post => async ({ blueprintId, synthesizerId }) =>
  (await post("/proxy/modules", { blueprint_id: blueprintId, synthesizer_id: synthesizerId })).flatMap(parseModule)