import { describe, expect, it } from "vitest"
import { ko, ok, type Result } from "../../../../shared/results/result"
import type { IdentityError } from "../../../../shared/http/identity.http"
import type { Session } from "../../../core/data/Session.type"
import type { Profile } from "../../../core/data/Profile.type"
import type { SessionsEffect } from "../../../core/data/Effect.type"
import type { CompleteRegistrationFct } from "../../api/completeRegistration.http"
import { makeComplete } from "../completion.adapter"

const session: Session = {
  accessToken: "access.token",
  accessExpiresAt: 1797156300000,
  refreshToken: "refresh.token",
  refreshExpiresAt: 1797760800000,
  account: { id: "3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e", username: "jdoe" },
  permissions: [ "accounts:read" ],
}

const password = "a-long-enough-password"
const profile: Profile = { username: "jdoe", password, password_confirmation: password }

const setup = (response: Result<Session, IdentityError> = ok(session)) => {
  const calls: { completionToken: string, profile: Profile }[] = []
  const completeRegistration: CompleteRegistrationFct = async (completionToken, profile) => {
    calls.push({ completionToken, profile })
    return response
  }
  const journal: string[] = []
  const run = async (effect: SessionsEffect) => {
    journal.push(`start:${effect.type}`)
    await new Promise(resolve => setTimeout(resolve, 0))
    journal.push(`end:${effect.type}`)
  }
  return { complete: makeComplete(completeRegistration, run), calls, journal }
}

describe("makeComplete", () => {
  it("returns the validation errors without calling identity for an invalid profile", async () => {
    const { complete, calls, journal } = setup()
    const errors = await complete("completion.token", { ...profile, username: "" })

    expect(errors).toEqual([ { field: "username", reason: "required" } ])
    expect(calls).toEqual([])
    expect(journal).toEqual([])
  })
  it("stores the session then navigates, in this order, and returns no error", async () => {
    const { complete, journal } = setup()
    const errors = await complete("completion.token", profile)

    expect(errors).toEqual([])
    expect(journal).toEqual([
      "start:sessions.session.store",
      "end:sessions.session.store",
      "start:sessions.navigate",
      "end:sessions.navigate",
    ])
  })
  it("returns the errors without running any effect when identity refuses", async () => {
    const { complete, journal } = setup(ko({ status: 409, code: "account/username-taken", errors: [] }))
    const errors = await complete("completion.token", profile)

    expect(errors).toEqual([ { field: "username", reason: "taken" } ])
    expect(journal).toEqual([])
  })
  it("passes the completion token and the validated profile to the call", async () => {
    const { complete, calls } = setup()
    await complete("completion.token", profile)

    expect(calls).toEqual([ { completionToken: "completion.token", profile } ])
  })
})