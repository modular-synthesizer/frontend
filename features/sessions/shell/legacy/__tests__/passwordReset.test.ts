import { describe, expect, it } from "vitest"
import { ko, ok, type Result } from "../../../../shared/results/result"
import type { IdentityError } from "../../../../shared/http/identity.http"
import type { SessionsEffect } from "../../../core/data/Effect.type"
import type { PasswordReset } from "../../../core/data/PasswordReset.type"
import type { Session } from "../../../core/data/Session.type"
import type { CompleteResetFct } from "../../api/completeReset.http"
import { makeResetPassword } from "../passwordReset.adapter"

const session: Session = {
  accessToken: "access.token",
  accessExpiresAt: 1797156300000,
  refreshToken: "refresh.token",
  refreshExpiresAt: 1797760800000,
  account: { id: "3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e", username: "jdoe" },
  permissions: [ "accounts:read" ],
}

const password = "a-long-enough-password"
const reset: PasswordReset = {
  email: "jdoe@example.com",
  code: "ABCD-EFGH",
  password,
  password_confirmation: password,
}

const setup = (response: Result<Session, IdentityError> = ok(session)) => {
  const calls: PasswordReset[] = []
  const completeReset: CompleteResetFct = async reset => {
    calls.push(reset)
    return response
  }
  const journal: string[] = []
  const run = async (effect: SessionsEffect) => {
    journal.push(`start:${effect.type}`)
    await new Promise(resolve => setTimeout(resolve, 0))
    journal.push(`end:${effect.type}`)
  }
  return { resetPassword: makeResetPassword(completeReset, run), calls, journal }
}

describe("makeResetPassword", () => {
  it("returns the validation errors without calling identity for an invalid reset", async () => {
    const { resetPassword, calls, journal } = setup()
    const errors = await resetPassword({ ...reset, code: "" })

    expect(errors).toEqual([ { field: "code", reason: "required" } ])
    expect(calls).toEqual([])
    expect(journal).toEqual([])
  })
  it("stores the session then navigates, in this order, and returns no error", async () => {
    const { resetPassword, journal } = setup()
    const errors = await resetPassword(reset)

    expect(errors).toEqual([])
    expect(journal).toEqual([
      "start:sessions.session.store",
      "end:sessions.session.store",
      "start:sessions.navigate",
      "end:sessions.navigate",
    ])
  })
  it("returns the errors without running any effect when identity refuses", async () => {
    const { resetPassword, journal } = setup(ko({ status: 400, code: "password-reset/code-expired", errors: [] }))
    const errors = await resetPassword(reset)

    expect(errors).toEqual([ { field: "code", reason: "expired" } ])
    expect(journal).toEqual([])
  })
  it("passes the email, the code and the password to the call", async () => {
    const { resetPassword, calls } = setup()
    await resetPassword(reset)

    expect(calls).toEqual([ reset ])
  })
})