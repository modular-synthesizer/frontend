import { describe, expect, it } from "vitest";
import { ko, ok } from "../../../../shared/results/result";
import { receiveLogin } from "../receiveLogin.process";
import type { IdentityError } from "../../../../shared/http/identity.http";
import type { Session } from "../../data/Session.type";

describe("receiveLogin", () => {
  const session: Session = {
    accessToken: "header.claims.signature",
    accessExpiresAt: 1797156300000,
    refreshToken: "refresh.token",
    refreshExpiresAt: 1797760800000,
    account: { id: "3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e", username: "jdoe" },
    permissions: [ "accounts:read" ],
  }

  const failWith = (error: IdentityError) => receiveLogin(ko(error))

  it("stores the session then redirects the user if the response was a success", () => {
    expect(receiveLogin(ok(session))).toEqual({
      effects: [
        { type: "sessions.session.store", session },
        { type: "sessions.navigate", to: "/" }
      ],
      errors: []
    })
  })
  it("returns form.invalid for invalid credentials", () => {
    expect(failWith({ status: 401, code: "session/invalid-credentials", errors: [] })).toEqual({
      effects: [],
      errors: [ { field: "form", reason: "invalid" } ]
    })
  })
  it("returns email.format when identity rejects the email", () => {
    const error = { status: 400, code: "request/invalid", errors: [ { path: "email", message: "Invalid email" } ] }
    expect(failWith(error)).toEqual({
      effects: [],
      errors: [ { field: "email", reason: "format" } ]
    })
  })
  it("returns form.invalid when identity rejects the password", () => {
    const error = { status: 400, code: "request/invalid", errors: [ { path: "password", message: "Too short" } ] }
    expect(failWith(error)).toEqual({
      effects: [],
      errors: [ { field: "form", reason: "invalid" } ]
    })
  })
  it("returns a single error when identity rejects both fields", () => {
    const error = {
      status: 400,
      code: "request/invalid",
      errors: [ { path: "password", message: "Too short" }, { path: "email", message: "Invalid email" } ]
    }
    expect(failWith(error)).toEqual({
      effects: [],
      errors: [ { field: "email", reason: "format" } ]
    })
  })
  it("returns form.unknown for a server error", () => {
    expect(failWith({ status: 503, code: "session/invalid-credentials", errors: [] })).toEqual({
      effects: [],
      errors: [ { field: "form", reason: "unknown" } ]
    })
  })
  it("returns form.unknown for an unknown code", () => {
    expect(failWith({ status: 403, code: "session/whatever", errors: [] })).toEqual({
      effects: [],
      errors: [ { field: "form", reason: "unknown" } ]
    })
  })
})