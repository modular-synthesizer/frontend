import { describe, expect, it } from "vitest";
import type { AccessToken, Session } from "../../../core/data/Session.type";
import { toLegacySession, toLegacyToken } from "../session.mapper"

describe("toLegacySession", () => {
  const session: Session = {
    accessToken: "access.token",
    accessExpiresAt: 1797156300000,
    refreshToken: "refresh.token",
    refreshExpiresAt: 1797760800000,
    account: { id: "3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e", username: "test_username" },
    permissions: [],
  }

  it("correctly translates a session into the legacy type", () => {
    expect(toLegacySession(session)).toEqual({
      id: "",
      token: "access.token",
      refreshToken: "refresh.token",
      accessExpiresAt: 1797156300000,
      rights: [],
      admin: false,
      account: { id: "3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e", username: "test_username", email: "" }
    })
  })
  it("reads every value from the given session", () => {
    const other: Session = {
      ...session,
      accessToken: "other.access",
      accessExpiresAt: 1797157000000,
      refreshToken: "other.refresh",
      account: { id: "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d", username: "test_other" },
    }

    expect(toLegacySession(other)).toEqual({
      id: "",
      token: "other.access",
      refreshToken: "other.refresh",
      accessExpiresAt: 1797157000000,
      rights: [],
      admin: false,
      account: { id: "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d", username: "test_other", email: "" }
    })
  })
  it("translates the permissions as legacy rights", () => {
    const withPermissions: Session = { ...session, permissions: [ "accounts:read", "groups:write" ] }

    expect(toLegacySession(withPermissions).rights).toEqual([
      { id: "", label: "accounts:read" },
      { id: "", label: "groups:write" }
    ])
  })
})

describe("toLegacyToken", () => {
  it("translates an access token as a legacy token", () => {
    const token: AccessToken = {
      accessToken: "test token",
      accessExpiresAt: 5000,
      account: { id: "test ID", username: "test username" },
      permissions: [ "test::right" ]
    }
    expect(toLegacyToken(token)).toEqual({
      token: "test token",
      accessExpiresAt: 5000,
      account: { username: "test username" },
      rights: [
        { id: "", label: "test::right" }
      ]
    })
  })
})