import { describe, expect, it } from "vitest"
import { toLinkTarget } from "../linkTarget"

describe("linktarget", () => {
  it("directly maps the name of a node to the given node", () => {
    expect(toLinkTarget("filter")).toEqual({ kind: "node", node: "filter" })
  })
  it("directly maps a parameter to the given parameter", () => {
    expect(toLinkTarget("filter.frequency")).toEqual({ kind: "param", node: "filter", field: "frequency" })
  })
  it("accepts numbers in a node name", () => {
    expect(toLinkTarget("osc1.frequency")).toEqual({ kind: "param", node: "osc1", field: "frequency" })
  })
  it("does not decompose the name of the parameter further", () => {
    expect(toLinkTarget("filter.a.b")).toEqual({ kind: "param", node: "filter", field: "a.b" })
  })
})