import { describe, expect, it } from "vitest"
import { parseCatalog } from "../Catalog.dto"
import { deepFreeze } from "../../../../shared/__tests__/utils/deepFreeze"
import { ko, ok } from "../../../../shared/results/result"

describe("parseCatalog", () => {
  const blueprint = {
    id: "id.vco", name: "VCO", slots: 4, experimental: false, x: 0, y: 10, scale: 1.0,
    category: { id: "id.sources", name: "sources" }
  }
  const entry = { id: "id.vco", name: "VCO", category: "sources" }

  it("parses a complete entry, excluding the ignored fields", () => {
    expect(parseCatalog(deepFreeze([ blueprint ]))).toEqual(ok([ entry ]))
  })
  it("returns an error if the payload is not an array", () => {
    expect(parseCatalog(null)).toEqual(ko({ status: 500, key: "unknown", message: "unknown" }))
  })
  it("does not include an entry without an id, and keeps the others", () => {
    const payload = deepFreeze([ { ...blueprint, id: undefined }, blueprint ])
    expect(parseCatalog(payload)).toEqual(ok([ entry ]))
  })
  it("does not include an entry with an empty id", () => {
    const payload = deepFreeze([ { ...blueprint, id: "" }, blueprint ])
    expect(parseCatalog(payload)).toEqual(ok([ entry ]))
  })
  it("does not include an entry without a category, or whose category has no name", () => {
    const unnamed = { ...blueprint, category: { id: "id.sources" } }
    const payload = deepFreeze([ { ...blueprint, category: null }, unnamed, blueprint ])
    expect(parseCatalog(payload)).toEqual(ok([ entry ]))
  })
  it("does not include an entry without a name, or that is not an object", () => {
    const payload = deepFreeze([ null, { ...blueprint, name: undefined }, blueprint ])
    expect(parseCatalog(payload)).toEqual(ok([ entry ]))
  })
})