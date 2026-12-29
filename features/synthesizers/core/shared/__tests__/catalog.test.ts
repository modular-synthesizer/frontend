import { describe, expect, it } from "vitest"
import { groupByCategory, needsCatalog } from "../catalog"
import type { CatalogEntry, CatalogStatus } from "../../data/Catalog.type"
import { toObjectId } from "../../../../shared/data/ObjectId.type"
import { deepFreeze } from "../../../../shared/__tests__/utils/deepFreeze"

describe("groupByCategory", () => {
  it("groups different categories in the order of appearance", () => {
    const payload: CatalogEntry[] = deepFreeze([
      { id: toObjectId("id.first"), name: "test.first", slots: 1000, category: "test.category" },
      { id: toObjectId("id.second"), name: "test.second", slots: 1000, category: "other.category" },
      { id: toObjectId("id.third"), name: "test.third", slots: 1000, category: "test.category" },
    ])
    expect(groupByCategory(payload)).toEqual([
      { name: "test.category", entries: [ payload[0], payload[2] ]},
      { name: "other.category", entries: [ payload[1] ]},
    ])
  })
  it("regroups records of the same category in a single one", () => {
    const payload: CatalogEntry[] = deepFreeze([
      { id: toObjectId("id.first"), name: "test.first", slots: 1000, category: "test.category" },
      { id: toObjectId("id.second"), name: "test.second", slots: 1000, category: "test.category" },
    ])
    expect(groupByCategory(payload)).toEqual([ { name: "test.category", entries: payload }, ])
  })
  it("handles an empty list", () => {
    expect(groupByCategory(deepFreeze([]))).toEqual([])
  })
  it("can handle a category named 'constructor'", () => {
    const payload: CatalogEntry[] = deepFreeze([
      { id: toObjectId("id.first"), name: "test.first", slots: 1000, category: "constructor" },
    ])
    expect(groupByCategory(payload)).toEqual([ { name: "constructor", entries: payload }, ])
  })
})

describe("needsCatalog", () => {
  it.each<CatalogStatus[]>([ [ "idle" ], [ "failed" ] ])("returns TRUE for a status %s", status => {
    expect(needsCatalog(status)).toEqual(true)
  })
  it.each<CatalogStatus[]>([ [ "loading" ], [ "loaded" ] ])("returns FALSE for a status %s", status => {
    expect(needsCatalog(status)).toEqual(false)
  })
})