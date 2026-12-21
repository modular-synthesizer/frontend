import { describe, expect, it } from "vitest"
import { ok } from "../../../../shared/results/result"
import type { PreRegisterFct } from "../../api/preRegister.http"
import type { ConfirmRegistrationFct } from "../../api/confirmRegistration.http"
import { makeConfirm, makeRequestCode } from "../registration.adapter"

const email = "jdoe@example.com"
const confirmation = { completionToken: "completion.token", expiresAt: 1797764400000 }

const fakePreRegister = () => {
  const calls: string[] = []
  const preRegister: PreRegisterFct = async email => {
    calls.push(email)
    return ok(undefined)
  }
  return { preRegister, calls }
}

const fakeConfirmRegistration = () => {
  const calls: { email: string, code: string }[] = []
  const confirmRegistration: ConfirmRegistrationFct = async (email, code) => {
    calls.push({ email, code })
    return ok(confirmation)
  }
  return { confirmRegistration, calls }
}

describe("makeRequestCode", () => {
  it("returns the errors without calling identity when the email is invalid", async () => {
    const { preRegister, calls } = fakePreRegister()
    const next = await makeRequestCode(preRegister)("not-an-email")
    expect(next).toEqual({ step: { step: "email" }, errors: [ { field: "email", reason: "format" } ] })
    expect(calls).toEqual([])
  })
  it("sends the trimmed email and moves to the code step", async () => {
    const { preRegister, calls } = fakePreRegister()
    const next = await makeRequestCode(preRegister)(`  ${email}  `)
    expect(calls).toEqual([ email ])
    expect(next).toEqual({ step: { step: "code", email }, errors: [] })
  })
})

describe("makeConfirm", () => {
  it("returns the error without calling identity when the code is empty", async () => {
    const { confirmRegistration, calls } = fakeConfirmRegistration()
    const next = await makeConfirm(confirmRegistration)(email, "")
    expect(next).toEqual({ step: { step: "code", email }, errors: [ { field: "code", reason: "required" } ] })
    expect(calls).toEqual([])
  })
  it("sends the email and the code and moves to the profile step", async () => {
    const { confirmRegistration, calls } = fakeConfirmRegistration()
    const next = await makeConfirm(confirmRegistration)(email, "ABCD-1234")
    expect(calls).toEqual([ { email, code: "ABCD-1234" } ])
    expect(next).toEqual({ step: { step: "profile", email, ...confirmation }, errors: [] })
  })
})