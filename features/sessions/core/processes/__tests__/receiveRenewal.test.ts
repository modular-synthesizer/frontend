import { describe, expect, it } from "vitest";
import { ko, ok } from "../../../../shared/results/result";
import type { AccessToken } from "../../data/Session.type";
import type { IdentityError } from "../../../../shared/http/identity.http";
import { receiveRenewal } from "../receiveRenewal.process";

const account = { id: "accountId", username: "username" }

const permissions = [ "read::all" ]

const accessToken: AccessToken = { accessToken: "test", accessExpiresAt: 0, account, permissions }

describe("receiveRenewal", () => {
  it("stores the session if the refresh token has not changed", () => {
    const results = receiveRenewal("token", "token", ok<AccessToken, IdentityError>(accessToken))
    expect(results).toEqual({ effects: [ { type: "sessions.token.store", token: accessToken } ] })
  })
  it("does not store the renewal if the refresh token has changed in the meantime", () => {
    const results = receiveRenewal("token", "other", ok<AccessToken, IdentityError>(accessToken))
    expect(results).toEqual({ effects: [ ] })
  })
  it("clears the session and navigates to the home if the request was unauthorized", () => {
    const error: IdentityError = { status: 401, code: "session/unauthenticated", errors: [] }
    const results = receiveRenewal("token", "token", ko<AccessToken, IdentityError>(error))
    expect(results).toEqual({ effects: [ { type: "sessions.session.clear" }, { type: "sessions.navigate", to: "/" } ] })
  })
  it("does not clear and redirect an unauthorized request if the refresh token has changed in the meantime", () => {
    const error: IdentityError = { status: 401, code: "session/unauthenticated", errors: [] }
    const results = receiveRenewal("token", "other", ko<AccessToken, IdentityError>(error))
    expect(results).toEqual({ effects: [ ] })
  })
  it("does nothing on an unknown error", () => {
    const error: IdentityError = { status: 500, code: "unknown", errors: [] }
    const results = receiveRenewal("token", "token", ko<AccessToken, IdentityError>(error))
    expect(results).toEqual({ effects: [ ] })
  })
})