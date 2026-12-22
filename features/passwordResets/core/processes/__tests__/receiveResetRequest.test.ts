import { describe, expect, it } from "vitest"
import { ko, ok } from "../../../../shared/results/result"
import type { IdentityError } from "../../../../shared/http/identity.http"
import { receiveResetRequest } from "../receiveResetRequest.process"

const email = "test@email.com"

describe("receiveResetRequest", () => {
  it("correctly goes to the code step if the response is successful", () => {
    const results = receiveResetRequest(email, ok(undefined))
    expect(results).toEqual({ step: { step: "code", email }, errors: [] })
  })
  it("correctly goes back to the email step with the correct error if the mailer is unavailable", () => {
    const response = ko<void, IdentityError>({ status: 503, code: "mailer/unavailable", errors: [] })
    const results = receiveResetRequest(email, response)
    expect(results).toEqual({ step: { step: "email" }, errors: [ { field: "form", reason: "mailer" } ] })
  })
  it("goes back to the email step with a default error if anything else happens", () => {
    const response = ko<void, IdentityError>({ status: 500, code: "error/unknown", errors: [] })
    const results = receiveResetRequest(email, response)
    expect(results).toEqual({ step: { step: "email" }, errors: [ { field: "form", reason: "unknown" } ] })
  })
})