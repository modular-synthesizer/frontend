import { describe, expect, it } from "vitest"
import { ko, ok } from "../../../../shared/results/result"
import { validateReset } from "../validateReset.process"

const email = "test@email.com"

const password = "longenoughpassword"

describe("validateReset", () => {
  it("validates the reset if everything is within boundaries", () => {
    const payload = { email, code: "  test ", password, password_confirmation: password }
    expect(validateReset(payload)).toEqual(ok(payload))
  })
  it("fails with an empty confirmation code", () => {
    const payload = { email, code: "", password, password_confirmation: password }
    expect(validateReset(payload)).toEqual(ko([ { field: "code", reason: "required" } ]))
  })
  it("fails with a short password", () => {
    const payload = { email, code: "test", password: "test", password_confirmation: "test" }
    expect(validateReset(payload)).toEqual(ko([ { field: "password", reason: "length" } ]))
  })
  it("fails with a confirmation not matching the password", () => {
    const payload = { email, code: "test", password, password_confirmation: "longenoughconfirmation" }
    expect(validateReset(payload)).toEqual(ko([ { field: "password_confirmation", reason: "confirmation" } ]))
  })
  it("combines errors if there are several ones", () => {
    const payload = { email, code: "", password: "", password_confirmation: "" }
    expect(validateReset(payload)).toEqual(ko([
      { field: "code", reason: "required" },
      { field: "password", reason: "required" },
      { field: "password_confirmation", reason: "required" },
    ]))
  })
})