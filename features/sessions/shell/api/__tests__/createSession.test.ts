import { describe, expect, it } from "vitest"
import { ko, ok, type Result } from "../../../../shared/results/result"
import type { IdentityError } from "../../../../shared/http/identity.http"
import { makeCreateSession } from "../createSession.http"
import { identityRecorder } from "../../../../shared/http/__tests__/utils/identityRecorder"

const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url")
const claims = { sub: "3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e", username: "jdoe", sid: "sid", jti: "jti", permissions: [ "accounts:read" ] }
const accessToken = `${encode({ alg: "EdDSA" })}.${encode(claims)}.signature`

const payload = {
  accessToken,
  accessExpiresAt: "2026-12-13T10:05:00Z",
  refreshToken: "refresh.token",
  refreshExpiresAt: "2026-12-20T10:00:00Z",
}

const credentials = { email: "jdoe@example.com", password: "a-long-enough-password" }

const run = async (response: Result<unknown, IdentityError>, input = credentials) => {
  const {requester, calls } = identityRecorder(response)
  const result = await makeCreateSession(requester)(input)
  return { result, calls }
}

describe("makeCreateSession", () => {
  it("calls the /sessions path", async () => {
    const { calls } = await run(ok(payload))
    expect(calls.map(({ path }) => path)).toEqual([ "/sessions" ])
  })
  it("sends only the email and the password", async () => {
    const withExtra = { ...credentials, username: "jdoe" }
    const { calls } = await run(ok(payload), withExtra)
    expect(calls[0]?.body).toStrictEqual(credentials)
  })
  it("sends no bearer", async () => {
    const { calls } = await run(ok(payload))
    expect(calls[0]?.bearer).toBeUndefined()
  })
  it("returns the parsed session on success", async () => {
    const { result } = await run(ok(payload))
    expect(result.orNull()).toEqual({
      accessToken,
      accessExpiresAt: 1797156300000,
      refreshToken: "refresh.token",
      refreshExpiresAt: 1797760800000,
      account: { id: claims.sub, username: "jdoe" },
      permissions: [ "accounts:read" ],
    })
  })
  it("passes the error through unchanged", async () => {
    const error = { status: 401, code: "session/invalid-credentials", errors: [] }
    const { result } = await run(ko(error))
    expect(result.error()).toEqual(error)
  })
  it("fails with a 500 when the payload is invalid", async () => {
    const { result } = await run(ok({ foo: "bar" }))
    expect(result.error()).toEqual({ status: 500, code: "unknown", errors: [] })
  })
})