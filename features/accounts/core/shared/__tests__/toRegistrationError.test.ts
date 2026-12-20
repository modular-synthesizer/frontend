import { describe, expect, it } from "vitest"
import { toRegistrationError } from "../toRegistrationError"

describe("toRegistrationError", () => {
  it("returns form.mailer when the mailer is unavailable", () => {
    const result = toRegistrationError({ status: 503, code: "mailer/unavailable", errors: [] })
    expect(result).toEqual({ field: "form", reason: "mailer" })
  })
  it.each([
    [ "registration/invalid-code", "invalid" ],
    [ "registration/code-expired", "expired" ],
    [ "registration/code-exhausted", "exhausted" ],
  ])("translates %s into code.%s", (code, reason) => {
    const result = toRegistrationError({ status: 400, code, errors: [] })
    expect(result).toEqual({ field: "code", reason })
  })
  it("returns email.format for an invalid request on the email", () => {
    const result = toRegistrationError({
      status: 400,
      code: "request/invalid",
      errors: [ { path: "email", message: "Invalid email" } ],
    })
    expect(result).toEqual({ field: "email", reason: "format" })
  })
  it("returns code.invalid for an invalid request on the code", () => {
    const result = toRegistrationError({
      status: 400,
      code: "request/invalid",
      errors: [ { path: "code", message: "Invalid code" } ],
    })
    expect(result).toEqual({ field: "code", reason: "invalid" })
  })
  it("returns form.unknown for a server error, even with a known code", () => {
    const result = toRegistrationError({ status: 500, code: "registration/invalid-code", errors: [] })
    expect(result).toEqual({ field: "form", reason: "unknown" })
  })
  it("returns form.unknown for an unknown code", () => {
    const result = toRegistrationError({ status: 400, code: "registration/whatever", errors: [] })
    expect(result).toEqual({ field: "form", reason: "unknown" })
  })
  it("returns form.unknown for an invalid request on another field", () => {
    const result = toRegistrationError({
      status: 400,
      code: "request/invalid",
      errors: [ { path: "username", message: "Invalid username" } ],
    })
    expect(result).toEqual({ field: "form", reason: "unknown" })
  })
})
