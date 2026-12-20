import { describe, expect, it } from "vitest"
import { toCompletionError } from "../toCompletionError"

describe("toCompletionError", () => {
  it("returns username.taken when the username is already taken", () => {
    const result = toCompletionError({ status: 409, code: "account/username-taken", errors: [] })
    expect(result).toEqual({ field: "username", reason: "taken" })
  })
  it("returns form.expired when the completion token is invalid", () => {
    const result = toCompletionError({ status: 401, code: "registration/invalid-completion-token", errors: [] })
    expect(result).toEqual({ field: "form", reason: "expired" })
  })
  it("returns username.format for an invalid request on the username", () => {
    const result = toCompletionError({
      status: 400,
      code: "request/invalid",
      errors: [ { path: "username", message: "Invalid username" } ],
    })
    expect(result).toEqual({ field: "username", reason: "format" })
  })
  it("returns password.length for an invalid request on the password", () => {
    const result = toCompletionError({
      status: 400,
      code: "request/invalid",
      errors: [ { path: "password", message: "Too short" } ],
    })
    expect(result).toEqual({ field: "password", reason: "length" })
  })
  it("returns form.unknown for an invalid request on another field", () => {
    const result = toCompletionError({
      status: 400,
      code: "request/invalid",
      errors: [ { path: "password_confirmation", message: "Unrecognized key" } ],
    })
    expect(result).toEqual({ field: "form", reason: "unknown" })
  })
  it("returns form.unknown for a server error, even with a known code", () => {
    const result = toCompletionError({ status: 500, code: "account/username-taken", errors: [] })
    expect(result).toEqual({ field: "form", reason: "unknown" })
  })
  it("returns form.unknown for an unknown code", () => {
    const result = toCompletionError({ status: 400, code: "registration/whatever", errors: [] })
    expect(result).toEqual({ field: "form", reason: "unknown" })
  })
})