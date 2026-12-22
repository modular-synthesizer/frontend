import { describe, expect, it } from "vitest"
import { toResetError } from "../toResetError"

const invalidRequest = (...paths: string[]) => ({
  status: 400,
  code: "request/invalid",
  errors: paths.map(path => ({ path, message: "invalid" })),
})

describe("toResetError", () => {
  it.each([
    [ "password-reset/invalid-code", "invalid" ],
    [ "password-reset/code-expired", "expired" ],
    [ "password-reset/code-exhausted", "exhausted" ],
  ])("translates %s into code.%s", (code, reason) => {
    expect(toResetError({ status: 400, code, errors: [] })).toEqual({ field: "code", reason })
  })
  it("returns password.length for an invalid request on the password", () => {
    expect(toResetError(invalidRequest("email", "password"))).toEqual({ field: "password", reason: "length" })
  })
  it("returns code.invalid for an invalid request on the code", () => {
    expect(toResetError(invalidRequest("email", "code"))).toEqual({ field: "code", reason: "invalid" })
  })
  it("returns form.unknown for an invalid request on another field", () => {
    expect(toResetError(invalidRequest("email"))).toEqual({ field: "form", reason: "unknown" })
  })
  it("returns form.unknown for a server error, even with a known code", () => {
    const error = { status: 500, code: "password-reset/invalid-code", errors: [] }
    expect(toResetError(error)).toEqual({ field: "form", reason: "unknown" })
  })
  it("returns form.unknown for a code from another domain, even on a known field", () => {
    const error = { ...invalidRequest("password"), code: "registration/invalid-code" }
    expect(toResetError(error)).toEqual({ field: "form", reason: "unknown" })
  })
})