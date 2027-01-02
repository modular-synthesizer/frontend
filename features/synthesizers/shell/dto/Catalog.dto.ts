import { toObjectId } from "../../../shared/data/ObjectId.type"
import type { HttpError } from "../../../shared/http/http"
import { ko, ok, type Result } from "../../../shared/results/result"
import type { CatalogEntry } from "../../core/data/Catalog.type"
import { isObject, isString } from "./guards"

export type ParseCatalogFct = (payload: unknown) => Result<CatalogEntry[], HttpError>

const INVALID_PAYLOAD: HttpError = { status: 500, key: "unknown", message: "unknown" }

const toEntry = (candidate: unknown): CatalogEntry[] => {
  if (!isObject(candidate)) return []
  const { id, name, category } = candidate
  if (!isString(id) || id === "" || !isString(name)) return []
  if (!isObject(category) || !isString(category.name)) return []
  return [ { id: toObjectId(id), name, category: category.name } ]
}

export const parseCatalog: ParseCatalogFct = payload =>
  Array.isArray(payload)
    ? ok<CatalogEntry[], HttpError>(payload.flatMap(toEntry))
    : ko<CatalogEntry[], HttpError>(INVALID_PAYLOAD)