import { describe, expect, it } from "vitest"
import { parseConfirmation } from "../Confirmation.dto"

const failure = { status: 500, code: "unknown", errors: [] }

describe("parseConfirmation", () => {
  const payload = (overrides: Record<string, unknown> = {}) => ({
    completionToken: "completion.token",
    expiresAt: "2026-12-20T11:00:00Z",
    ...overrides,
  })

  it("returns the confirmation with expiresAt in milliseconds", () => {
    expect(parseConfirmation(payload()).orNull()).toEqual({
      completionToken: "completion.token",
      expiresAt: 1797764400000,
    })
  })
  it("fails when the completion token is missing", () => {
    expect(parseConfirmation(payload({ completionToken: undefined })).error()).toEqual(failure)
  })
  it("fails when expiresAt is not a date", () => {
    expect(parseConfirmation(payload({ expiresAt: "tomorrow" })).error()).toEqual(failure)
  })
})