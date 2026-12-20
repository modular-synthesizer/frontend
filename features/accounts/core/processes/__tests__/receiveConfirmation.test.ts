import { describe, expect, it } from "vitest";
import { receiveConfirmation } from "../receiveConfirmation.process";
import { ko, ok } from "../../../../shared/results/result";

const email = "test@email.com"
const expiresAt = 1735737120000
const completionToken = "completion.token"

describe("receiveConfirmation", () => {
  it("goes to the profile if the response is ok", () => {
    const payload = { completionToken, expiresAt }
    expect(receiveConfirmation(email, ok(payload))).toEqual({
      step: { step: "profile", email, expiresAt, completionToken }, errors: []
    })
  })
  it("sends the correct error when the code is deemed invalid", () => {
    const result = receiveConfirmation(email, ko({ status: 422, code: "registration/invalid-code", errors: [] }))
    const error = { field: "code", reason: "invalid" }
    expect(result).toEqual({ step: { step: "code", email }, errors: [ error ] })
  })
  it("sends the correct error when the code is deemed expired", () => {
    const result = receiveConfirmation(email, ko({ status: 422, code: "registration/code-expired", errors: [] }))
    const error = { field: "code", reason: "expired" }
    expect(result).toEqual({ step: { step: "code", email }, errors: [ error ] })
  })
  it("sends the correct error when the code is deemed exhausted", () => {
    const result = receiveConfirmation(email, ko({ status: 422, code: "registration/code-exhausted", errors: [] }))
    const error = { field: "code", reason: "exhausted" }
    expect(result).toEqual({ step: { step: "code", email }, errors: [ error ] })
  })
  it("sends the correct error when the response has an invalid error", () => {
    const result = receiveConfirmation(email, ko({ status: 500, code: "any/error", errors: [] }))
    const error = { field: "form", reason: "unknown" }
    expect(result).toEqual({ step: { step: "code", email }, errors: [ error ] })
  })
})