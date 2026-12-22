import { describe, expect, it } from "vitest"
import { ko, ok } from "../../../../shared/results/result"
import type { IdentityError } from "../../../../shared/http/identity.http"
import type { Session } from "../../data/Session.type"
import { receiveReset } from "../receiveReset.process"

describe("receiveReset", () => {
  const session: Session = {
    accessToken: "header.claims.signature",
    accessExpiresAt: 1797156300000,
    refreshToken: "refresh.token",
    refreshExpiresAt: 1797760800000,
    account: { id: "3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e", username: "jdoe" },
    permissions: [ "accounts:read" ],
  }

  const failWith = (error: IdentityError) => receiveReset(ko(error))

  it("stores the session then navigates home, without errors", () => {
    expect(receiveReset(ok(session))).toEqual({
      effects: [
        { type: "sessions.session.store", session },
        { type: "sessions.navigate", to: "/" },
      ],
      errors: [],
    })
  })
  it("returns code.expired without effects when the code has expired", () => {
    expect(failWith({ status: 400, code: "password-reset/code-expired", errors: [] })).toEqual({
      effects: [],
      errors: [ { field: "code", reason: "expired" } ],
    })
  })
  it("returns form.unknown without effects for a server error", () => {
    expect(failWith({ status: 500, code: "unknown", errors: [] })).toEqual({
      effects: [],
      errors: [ { field: "form", reason: "unknown" } ],
    })
  })
})