import type { Result } from "../../../shared/results/result";
import type { CatalogEntry } from "../../core/data/Catalog.type";
import type { HttpError, HttpRequest } from "../../../shared/http/http";
import { parseCatalog } from "../dto/Catalog.dto";
import { get } from "../../../shared/http/nuxt.http";

export type ListCatalogFct = () => Promise<Result<CatalogEntry[], HttpError>>

export type ListCatalogFactory = (get: HttpRequest) => ListCatalogFct

export const makeListCatalog: ListCatalogFactory = get => async () =>
  (await get("/proxy/blueprints", {})).flatMap(parseCatalog)

export const listCatalog = makeListCatalog(get)