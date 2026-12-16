import { describe , expect, it} from "vitest";
import { validateCredentials } from "../validateCredentials.process";

describe("validateCredentials", () => {
  it("returns OK for valid credentials", () => {
    const credentials = Object.freeze({ email: "test@email.com", password: "testpassword"})
    const result = validateCredentials(credentials)

    expect(result.orNull()).toEqual(credentials)
    expect(result.orNull()).not.toBe(credentials)
  })
  it("returns the correct error for a missing email", () => {
    const credentials = Object.freeze({ email: "", password: "testpassword"})
    const result = validateCredentials(credentials)

    expect(result.error()).toEqual([ { field: "email", reason: "required" } ])
  })
  it("returns the correct error for an email address with an invalid format", () => {
    const credentials = Object.freeze({ email: "test", password: "testpassword"})
    const result = validateCredentials(credentials)

    expect(result.error()).toEqual([ { field: "email", reason: "format" } ])
  })
  it("returns the correct error for a missing password", () => {
    const credentials = Object.freeze({ email: "test@email.com", password: ""})
    const result = validateCredentials(credentials)

    expect(result.error()).toEqual([ { field: "password", reason: "required" } ])
  })
  it("can combine errors", () => {
    const credentials = Object.freeze({ email: "test", password: ""})
    const result = validateCredentials(credentials)

    expect(result.error()).toEqual([
      { field: "email", reason: "format" },
      { field: "password", reason: "required" }
    ])
  })
  it("trims the email in the process", () => {
    const credentials = Object.freeze({ email: " test@email.com  ", password: "testpassword"})
    const expected = { ...credentials, email: "test@email.com" }
    const result = validateCredentials(credentials)

    expect(result.orNull()).toEqual(expected)
    expect(result.orNull()).not.toBe(credentials)
  })
})