import type { Mapper } from "~/features/shared/types/mapper.type"
import type { CatalogCategory, CatalogEntry, CatalogStatus } from "../data/Catalog.type"

export const groupByCategory: Mapper<readonly CatalogEntry[], CatalogCategory[]> = entries => {
  const categories: Map<string, CatalogCategory> = new Map()
  for (const entry of entries) {
    const category = categories.get(entry.category)
    if (!category) categories.set(entry.category, { name: entry.category, entries: [ entry ]})
    else category.entries.push(entry)
  }
  return [ ...categories.values() ]
}

export const needsCatalog: Mapper<CatalogStatus, boolean> = status => ["idle", "failed"].includes(status)