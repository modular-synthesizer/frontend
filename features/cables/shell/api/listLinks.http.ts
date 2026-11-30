import { get } from "../../../shared/http/nuxt.http"
import type { ObjectId } from "../../../shared/data/ObjectId.type"
import type { HttpError, HttpRequest } from "../../../shared/http/http"
import { ko, ok, type Result } from "../../../shared/results/result"

const INVALID_PAYLOAD: HttpError = { status: 500, key: "unknown", message: "unknown" }

const toArray = (payload: unknown): Result<unknown[], HttpError> =>
  Array.isArray(payload)
    ? ok<unknown[], HttpError>(payload)
    : ko<unknown[], HttpError>(INVALID_PAYLOAD)

export type ListLinksFct = (synthesizerId: ObjectId) => Promise<Result<unknown[], HttpError>>
export const makeListLinks = (get: HttpRequest): ListLinksFct => async synthesizerId =>
  (await get("/proxy/links", { synthesizer_id: synthesizerId })).flatMap(toArray)

export const listLinks = makeListLinks(get)
