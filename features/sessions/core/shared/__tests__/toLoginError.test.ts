import { describe, expect, it } from "vitest"
import { toLoginError } from "../toLoginError"

describe("toLoginError", () => {
  it("returns form.invalid for invalid credentials", () => {
    const result = toLoginError({ status: 401, code: "session/invalid-credentials", errors: [] })
    expect(result).toEqual({ field: "form", reason: "invalid" })
  })
  it("returns email.format for an invalid email", () => {
    const result = toLoginError({
      status: 400,
      code: "request/invalid",
      errors: [{ path: "email", message: "Invalid email" }],
    })
    expect(result).toEqual({ field: "email", reason: "format" })
  })
  it("returns form.invalid for an invalid password", () => {
    const result = toLoginError({
      status: 400,
      code: "request/invalid",
      errors: [{ path: "password", message: "Too short" }],
    })
    expect(result).toEqual({ field: "form", reason: "invalid" })
  })
  it("returns form.unknown for a server error", () => {
    const result = toLoginError({ status: 503, code: "session/invalid-credentials", errors: [] })
    expect(result).toEqual({ field: "form", reason: "unknown" })
  })
  it("returns form.unknown for an unknown code", () => {
    const result = toLoginError({ status: 403, code: "session/whatever", errors: [] })
    expect(result).toEqual({ field: "form", reason: "unknown" })
  })
})