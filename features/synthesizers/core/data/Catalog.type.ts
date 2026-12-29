import type { ObjectId } from "~/features/shared/data/ObjectId.type"
import type { ListStatus } from "./ListStatus.type"

export type CatalogEntry = { id: ObjectId, name: string, slots: number, category: string }
export type CatalogCategory = { name: string, entries: CatalogEntry[] }
export type CatalogStatus = "idle" | ListStatus