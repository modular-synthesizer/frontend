import { describe, expect, it } from "vitest"
import { isLegacySession } from "../isLegacySession"

describe("isLegacySession", () => {
  it("returns TRUE for a session with token, and without refresh token", () => {
    expect(isLegacySession("token", "")).toBe(true)
  })
  it("returns FALSE for a session with neither", () => {
    expect(isLegacySession("", "")).toBe(false)
  })
  it("returns FALSE for a session with both", () => {
    expect(isLegacySession("token", "refresh")).toBe(false)
  })
})