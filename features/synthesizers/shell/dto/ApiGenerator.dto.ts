import type { HttpError } from "../../../shared/http/http"
import { ko, ok, type Result } from "../../../shared/results/result"
import { isObject, isString } from "./guards"

export type ApiGenerator = { id: string, name: string, code: string }

const INVALID_PAYLOAD: HttpError = { status: 500, key: "unknown", message: "unknown" }

export type ParseGeneratorsFct = (payload: unknown) => Result<ApiGenerator[], HttpError>

const toGenerator = (candidate: unknown): ApiGenerator[] => {
  if (!isObject(candidate)) return []
  const { code, id, name } = candidate
  if (!isString(code) || !isString(name) || !isString(id)) return []
  return [ { code, name, id } ]
}

export const parseGenerators: ParseGeneratorsFct = payload =>
  Array.isArray(payload)
    ? ok<ApiGenerator[], HttpError>(payload.flatMap(toGenerator))
    : ko<ApiGenerator[], HttpError>(INVALID_PAYLOAD)