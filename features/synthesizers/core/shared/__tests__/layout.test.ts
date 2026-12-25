import { describe, expect, it } from "vitest"
import { moduleBox } from "../layout"

describe("moduleBox", () => {
  it("correctly places a module at the origin", () => {
    expect(moduleBox({ rack: 0, slot: 0 }, 2)).toEqual({ x: 0, y: 0, width: 40, height: 400 })
  })
  it("correctly places a module at given coordinates", () => {
    expect(moduleBox({ rack: 2, slot: 5 }, 2)).toEqual({ x: 100, y: 800, width: 40, height: 400 })
  })
  it("correctly places a bigger module", () => {
    expect(moduleBox({ rack: 0, slot: 0 }, 10)).toEqual({ x: 0, y: 0, width: 200, height: 400 })
  })
})