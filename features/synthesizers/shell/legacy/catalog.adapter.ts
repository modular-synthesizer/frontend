import type { CatalogEntry, CatalogStatus } from "../../core/data/Catalog.type"
import { receiveList } from "../../core/processes/receiveList.process"
import { needsCatalog } from "../../core/shared/catalog"
import { listCatalog, type ListCatalogFct } from "../api/listCatalog.http"

export type CatalogTarget = { entries: { value: CatalogEntry[] }, status: { value: CatalogStatus } }

export type LoadCatalogFct = (target: CatalogTarget) => Promise<void>

export type LoadCatalogFactory = (list: ListCatalogFct) => LoadCatalogFct

export const makeLoadCatalog: LoadCatalogFactory = list => async ({ entries, status }) => {
  if (!needsCatalog(status.value)) return
  status.value = "loading"
  const response = await list()
  const received = receiveList(entries.value, response)
  entries.value = received.items
  status.value = received.status
}

export const loadCatalog = makeLoadCatalog(listCatalog)