import { describe, expect, it } from "vitest"
import { ko, ok, type Result } from "../../../../shared/results/result"
import type { RequestResetFct } from "../../api/requestReset.http"
import { makeRequestCode } from "../requestCode.adapter"
import type { IdentityError } from "../../../../shared/http/identity.http"

const email = "test@email.com"

const fakeRequestReset = (response: Result<void, IdentityError> = ok(undefined)) => {
  const calls: string[] = []
  const requestReset: RequestResetFct = async email => {
    calls.push(email)
    return response
  }
  return { requestReset, calls }
}

describe("makeRequestCode", () => {
  it("stays on the email step without calling identity when the email is invalid", async () => {
    const { requestReset, calls } = fakeRequestReset()
    const next = await makeRequestCode(requestReset)("not-an-email")
    expect(next).toEqual({ step: { step: "email" }, errors: [ { field: "email", reason: "format" } ] })
    expect(calls).toEqual([])
  })
  it("sends the trimmed email and moves to the code step", async () => {
    const { requestReset, calls } = fakeRequestReset()
    const next = await makeRequestCode(requestReset)(`  ${email}  `)
    expect(calls).toEqual([ email ])
    expect(next).toEqual({ step: { step: "code", email }, errors: [] })
  })
  it("goes back to the email step with the error when identity fails", async () => {
    const { requestReset } = fakeRequestReset(ko({ status: 503, code: "mailer/unavailable", errors: [] }))
    const next = await makeRequestCode(requestReset)(email)
    expect(next).toEqual({ step: { step: "email" }, errors: [ { field: "form", reason: "mailer" } ] })
  })
})