import type { ObjectId } from "../../../shared/data/ObjectId.type"
import type { HttpError, HttpRequest } from "../../../shared/http/http"
import { ok, type Result } from "../../../shared/results/result"

export type DeleteModuleFct = (id: ObjectId) => Promise<Result<void, HttpError>>

export type DeleteModuleFactory = (del: HttpRequest) => DeleteModuleFct

export const deleteModule: DeleteModuleFactory = client => async id =>
  (await client(`/proxy/modules/${id}`, {})).flatMap(() => ok<void, HttpError>(undefined))
