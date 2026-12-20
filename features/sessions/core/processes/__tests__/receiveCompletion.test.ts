import { describe, expect, it } from "vitest"
import { ko, ok } from "../../../../shared/results/result"
import type { IdentityError } from "../../../../shared/http/identity.http"
import type { Session } from "../../data/Session.type"
import { receiveCompletion } from "../receiveCompletion.process"

describe("receiveCompletion", () => {
  const session: Session = {
    accessToken: "header.claims.signature",
    accessExpiresAt: 1797156300000,
    refreshToken: "refresh.token",
    refreshExpiresAt: 1797760800000,
    account: { id: "3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e", username: "jdoe" },
    permissions: [ "accounts:read" ],
  }

  const failWith = (error: IdentityError) => receiveCompletion(ko(error))

  it("stores the session then navigates home, without errors", () => {
    expect(receiveCompletion(ok(session))).toEqual({
      effects: [
        { type: "sessions.session.store", session },
        { type: "sessions.navigate", to: "/" },
      ],
      errors: [],
    })
  })
  it("returns username.taken without effects when the username is taken", () => {
    expect(failWith({ status: 409, code: "account/username-taken", errors: [] })).toEqual({
      effects: [],
      errors: [ { field: "username", reason: "taken" } ],
    })
  })
  it("returns form.expired without effects when the completion token has expired", () => {
    expect(failWith({ status: 401, code: "registration/invalid-completion-token", errors: [] })).toEqual({
      effects: [],
      errors: [ { field: "form", reason: "expired" } ],
    })
  })
})