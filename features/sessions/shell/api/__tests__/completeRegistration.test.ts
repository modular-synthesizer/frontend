import { describe, expect, it } from "vitest"
import { ko, ok, type Result } from "../../../../shared/results/result"
import type { IdentityError } from "../../../../shared/http/identity.http"
import { identityRecorder } from "../../../../shared/http/__tests__/utils/identityRecorder"
import { makeCompleteRegistration } from "../completeRegistration.http"

const sub = "3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e"
const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url")
const claims = { sub, username: "jdoe", sid: "sid", jti: "jti", permissions: [ "accounts:read" ] }
const accessToken = `${encode({ alg: "EdDSA" })}.${encode(claims)}.signature`

const payload = {
  accessToken,
  accessExpiresAt: "2026-12-13T10:05:00Z",
  refreshToken: "refresh.token",
  refreshExpiresAt: "2026-12-20T10:00:00Z",
  account: { id: sub, username: "jdoe" },
}

const profile = { username: "jdoe", password: "a-long-enough-password", password_confirmation: "a-long-enough-password" }

const run = async (response: Result<unknown, IdentityError>) => {
  const { requester, calls } = identityRecorder(response)
  const result = await makeCompleteRegistration(requester)("completion.token", profile)
  return { result, calls }
}

describe("makeCompleteRegistration", () => {
  it("calls the /registrations/completion path", async () => {
    const { calls } = await run(ok(payload))
    expect(calls.map(({ path }) => path)).toEqual([ "/registrations/completion" ])
  })
  it("sends the username and the password, without the confirmation", async () => {
    const { calls } = await run(ok(payload))
    expect(calls[0]?.body).toStrictEqual({ username: "jdoe", password: "a-long-enough-password" })
  })
  it("sends the completion token as the bearer", async () => {
    const { calls } = await run(ok(payload))
    expect(calls[0]?.bearer).toBe("completion.token")
  })
  it("returns the parsed session on success", async () => {
    const { result } = await run(ok(payload))
    expect(result.orNull()).toEqual({
      accessToken,
      accessExpiresAt: 1797156300000,
      refreshToken: "refresh.token",
      refreshExpiresAt: 1797760800000,
      account: { id: sub, username: "jdoe" },
      permissions: [ "accounts:read" ],
    })
  })
  it("passes the error through unchanged", async () => {
    const error = { status: 409, code: "account/username-taken", errors: [] }
    const { result } = await run(ko(error))
    expect(result.error()).toEqual(error)
  })
})