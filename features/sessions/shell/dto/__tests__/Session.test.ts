import { describe, expect, it } from "vitest"
import { parseAccessToken, parseSession } from "../Session.dto"

const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url")
const jwt = (claims: unknown) => `${encode({ alg: "EdDSA", typ: "JWT" })}.${encode(claims)}.signature`

const claims = {
  sub: "3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e",
  username: "jdoe",
  sid: "session-id",
  jti: "token-id",
  permissions: [ "accounts:read", "groups:write" ],
}

const failure = { status: 500, code: "unknown", errors: [] }

describe("parseSession", () => {
  const payload = (overrides: Record<string, unknown> = {}) => ({
    accessToken: jwt(claims),
    accessExpiresAt: "2026-12-13T10:05:00Z",
    refreshToken: "refresh.token",
    refreshExpiresAt: "2026-12-20T10:00:00Z",
    ...overrides,
  })

  const session = {
    accessToken: jwt(claims),
    accessExpiresAt: 1797156300000,
    refreshToken: "refresh.token",
    refreshExpiresAt: 1797760800000,
    account: { id: "3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e", username: "jdoe" },
    permissions: [ "accounts:read", "groups:write" ],
  }
  it("returns the session with dates in milliseconds", () => {
    expect(parseSession(payload()).orNull()).toEqual(session)
  })
  it("reads the account and the permissions from the claims", () => {
    const result = parseSession(payload()).orNull()
    expect(result?.account).toEqual({ id: claims.sub, username: claims.username })
    expect(result?.permissions).toEqual(claims.permissions)
  })
  it("decodes base64url claims containing - and _", () => {
    const tricky = { ...claims, username: "~~~???>>>" }
    const segment = encode(tricky)
    expect(segment).toMatch(/-/)
    expect(segment).toMatch(/_/)
    const result = parseSession(payload({ accessToken: jwt(tricky) })).orNull()
    expect(result?.account.username).toBe("~~~???>>>")
  })
  it("fails when the refresh token is missing", () => {
    expect(parseSession(payload({ refreshToken: undefined })).error()).toEqual(failure)
  })
  it("fails when the access token is not a JWT", () => {
    const accessToken = `${encode({ alg: "EdDSA" })}.${encode(claims)}`
    expect(parseSession(payload({ accessToken })).error()).toEqual(failure)
  })
  it("fails when the claims have no permissions", () => {
    const { permissions: _, ...withoutPermissions } = claims
    expect(parseSession(payload({ accessToken: jwt(withoutPermissions) })).error()).toEqual(failure)
  })
  it("fails when permissions are not strings", () => {
    const withWrongPermissions = { ...claims, permissions: [ 42 ] }
    expect(parseSession(payload({ accessToken: jwt(withWrongPermissions) })).error()).toEqual(failure)
  })
  it("ignores extra fields such as the account of a completion", () => {
    const account = { id: claims.sub, email: "jdoe@example.com", username: "jdoe", createdAt: "2026-01-01T00:00:00Z" }
    expect(parseSession(payload({ account })).orNull()).toEqual(session)
  })
})

describe("parseAccessToken", () => {
  const payload = (overrides: Record<string, unknown> = {}) => ({
    accessToken: jwt(claims),
    accessExpiresAt: "2026-12-13T10:05:00Z",
    ...overrides,
  })
  it("correctly parses an access token", () => {
    expect(parseAccessToken(payload()).orNull()).toEqual({
      accessToken: jwt(claims),
      accessExpiresAt: 1797156300000,
      account: { id: "3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e", username: "jdoe" },
      permissions: [ "accounts:read", "groups:write" ],
    })
  })
  it("fails if there is no accessExpiresAt field", () => {
    const { accessExpiresAt: _, ...withoutExpiration } = payload()
    expect(parseAccessToken(withoutExpiration).error()).toEqual(failure)
  })
  it("fails if the access token is invalid", () => {
    const invalidPayload = { ...payload(), accessToken: "invalid token" }
    expect(parseAccessToken(invalidPayload).error()).toEqual(failure)
  })
})
