import { describe, expect, it } from "vitest"
import { ko, ok, type Result } from "../../../../shared/results/result"
import type { IdentityError } from "../../../../shared/http/identity.http"
import { makeRenewToken } from "../renewToken.http"
import { identityRecorder } from "../../../../shared/http/__tests__/utils/identityRecorder"

const sub = "3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e"
const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url")
const claims = { sub, username: "jdoe", sid: "sid", jti: "jti", permissions: [ "accounts:read" ] }
const accessToken = `${encode({ alg: "EdDSA" })}.${encode(claims)}.signature`

const payload = {
  accessToken,
  accessExpiresAt: "2026-12-13T10:05:00Z",
}

const run = async (response: Result<unknown, IdentityError>, input = "") => {
  const { requester, calls } = identityRecorder(response)
  const result = await makeRenewToken(requester)(input)
  return { result, calls }
}

describe("makeRenewToken", () => {
  it("sends the path, body, and bearer correctly to the renew route", async () => {
    const { calls } = await run(ok(payload), "renew token")
    expect(calls).toStrictEqual([
      { path: "/sessions/current/token", body: {}, bearer: "renew token" }
    ])
  })
  it("returns the parsed access token on success", async () => {
    const { result } = await run(ok(payload))
    expect(result.orNull()).toEqual({
      accessToken,
      accessExpiresAt: 1797156300000,
      account: { id: sub, username: "jdoe" },
      permissions: [ "accounts:read" ]
    })
  })
  it("passes the error through unchanged", async () => {
    const error = { status: 401, code: "session/unauthenticated", errors: [] }
    const { result } = await run(ko(error))
    expect(result.error()).toEqual(error)
  })
  it("fails with a 500 when the payload is invalid", async () => {
    const { result } = await run(ok({ foo: "bar" }))
    expect(result.error()).toEqual({ status: 500, code: "unknown", errors: [] })
  })
})