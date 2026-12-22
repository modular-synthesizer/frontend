import { describe, expect, it } from "vitest"
import { toPasswordResetError } from "../toPasswordResetError"

describe("toPasswordResetError", () => {
  it("correctly converts a mailer unavailable error", () => {
    const result = toPasswordResetError({ status: 503, code: "mailer/unavailable", errors: [] })
    expect(result).toEqual({ field: "form", reason: "mailer" })
  })
  it("correctly converts an invalid email format error", () => {
    const errors = [ { path: "email", message: "format" }, { path: "password", message: "format" } ]
    const error = { status: 400, code: "request/invalid", errors }
    expect(toPasswordResetError(error)).toEqual({ field: "email", reason: "format" })
  })
  it("correctly falls back to the default error for an invalid email format error with an incorrect status", () => {
    const error = { status: 500, code: "request/invalid", errors: [ { path: "email", message: "format" } ] }
    expect(toPasswordResetError(error)).toEqual({ field: "form", reason: "unknown" })
  })
  it("correctly falls back to the default error on an unknown invalid request error", () => {
    const error = { status: 400, code: "request/invalid", errors: [ { path: "password", message: "format" } ] }
    expect(toPasswordResetError(error)).toEqual({ field: "form", reason: "unknown" })
  })
  it("correctly falls back to the default error when an unknown error appears", () => {
    const error = { status: 400, code: "unknown/error", errors: [ { path: "email", message: "format" } ] }
    expect(toPasswordResetError(error)).toEqual({ field: "form", reason: "unknown" })
  })
})