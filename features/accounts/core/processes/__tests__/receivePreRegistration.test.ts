import { describe, expect, it } from "vitest";
import { ko, ok } from "../../../../shared/results/result";
import { receivePreRegistration } from "../receivePreRegistration.process";

const email = "test@email.com"

describe("receivePreRegistration", () => {
  it("returns ok if the registration was successfully conducted", () => {
    expect(receivePreRegistration(email, ok(undefined))).toEqual({
      step: { step: "code", email }, errors: []
    })
  })
  it("correctly maps an error from the mailer that is currently unavailable", () => {
    const result = receivePreRegistration(email, ko({ status: 503, code: "mailer/unavailable", errors: [] }))
    const error = { field: "form", reason: "mailer" }
    expect(result).toEqual({ step: { step: "email" }, errors: [ error ] })
  })
  it("correctly maps an unknown error", () => {
    const result = receivePreRegistration(email, ko({ status: 500, code: "unknown", errors: [] }))
    const error = { field: "form", reason: "unknown" }
    expect(result).toEqual({ step: { step: "email" }, errors: [ error ] })
  })
})
