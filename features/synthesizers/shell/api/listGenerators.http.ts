import type { Result } from "../../../shared/results/result"
import type { HttpError, HttpRequest } from "../../../shared/http/http"
import { get } from "../../../shared/http/nuxt.http"
import { parseGenerators, type ApiGenerator } from "../dto/ApiGenerator.dto"

export type ListGeneratorsFct = () => Promise<Result<ApiGenerator[], HttpError>>

export const makeListGenerators = (get: HttpRequest): ListGeneratorsFct => async () =>
  (await get("/proxy/generators", {})).flatMap(parseGenerators)

export const listGenerators = makeListGenerators(get)