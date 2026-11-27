import type { Result } from "../../../shared/results/result"
import type { HttpError, HttpRequest } from "../../../shared/http/http"
import { get } from "../../../shared/http/nuxt.http"
import { parseSynthesizer, type ApiSynthesizerDetails } from "../dto/ApiSynthesizer.dto"
import type { ObjectId } from "../../../shared/data/ObjectId.type"

export type GetSynthesizerFct = (id: ObjectId) => Promise<Result<ApiSynthesizerDetails, HttpError>>

export const makeGetSynthesizer = (get: HttpRequest): GetSynthesizerFct => async id =>
  (await get(`/proxy/synthesizers/${id}`, {})).flatMap(parseSynthesizer)

export const getSynthesizer = makeGetSynthesizer(get)