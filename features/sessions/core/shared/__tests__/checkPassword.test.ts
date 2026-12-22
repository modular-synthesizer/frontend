import { describe, expect, it } from "vitest"
import { checkPassword } from "../checkPassword"

describe("checkPassword", () => {
  it.each([
    [ "15", "123456789123456" ],
    [ "128", "r".repeat(128) ],
  ])("validates a password with %s characters", (_, password) => {
    const payload = { password, password_confirmation: password }
    expect(checkPassword(payload)).toEqual([])
  })
  it("fails with an empty password", () => {
    const payload = { password: "", password_confirmation: "" }
    expect(checkPassword(payload)).toEqual([
      { field: "password", reason: "required" },
      { field: "password_confirmation", reason: "required" }
    ])
  })
  it("fails with an empty password, even if the confirmation is given", () => {
    const payload = { password: "", password_confirmation: "longenoughconfirmation" }
    expect(checkPassword(payload)).toEqual([ { field: "password", reason: "required" } ])
  })
  it("fails with a too short password", () => {
    const payload = { password: "12345678912345", password_confirmation: "12345678912345" }
    expect(checkPassword(payload)).toEqual([ { field: "password", reason: "length" } ])
  })
  it("fails with a too long password", () => {
    const payload = { password: "p".repeat(129), password_confirmation: "p".repeat(129) }
    expect(checkPassword(payload)).toEqual([ { field: "password", reason: "length" } ])
  })
  it("fails if the confirmation is not given", () => {
    const payload = { password: "superlongpassword", password_confirmation: "" }
    expect(checkPassword(payload)).toEqual([ { field: "password_confirmation", reason: "required" } ])
  })
  it("fails if the confirmation does not match the password", () => {
    const payload = { password: "superlongpassword", password_confirmation: "otherlongenoughpassword" }
    expect(checkPassword(payload)).toEqual([ { field: "password_confirmation", reason: "confirmation" } ])
  })
})