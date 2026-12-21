import { describe, expect, it } from "vitest"
import { ko, ok, type Result } from "../../../../shared/results/result"
import type { IdentityError } from "../../../../shared/http/identity.http"
import type { SessionsEffect } from "../../../core/data/Effect.type"
import type { AccessToken } from "../../../core/data/Session.type"
import { makeFreshToken, type FreshTokenPorts } from "../freshToken.adapter"

type State = ReturnType<FreshTokenPorts["session"]>

const NOW = 1_000_000
const FAR = NOW + 60_000
const NEAR = NOW + 10_000

const anonymous: State = { token: "", refreshToken: "", accessExpiresAt: 0 }
const identified = (accessExpiresAt: number): State => ({
  token: "old.token", refreshToken: "refresh.token", accessExpiresAt
})

const renewed: AccessToken = {
  accessToken: "new.token",
  accessExpiresAt: NOW + 300_000,
  account: { id: "3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e", username: "jdoe" },
  permissions: [],
}

const success = ok<AccessToken, IdentityError>(renewed)
const unauthorized = ko<AccessToken, IdentityError>({ status: 401, code: "session/unauthenticated", errors: [] })
const serverError = ko<AccessToken, IdentityError>({ status: 500, code: "unknown", errors: [] })

const setup = (initial: State, response: Result<AccessToken, IdentityError> = success) => {
  let state = { ...initial }
  let now = NOW
  const sent: string[] = []
  const effects: SessionsEffect[] = []
  const run = async (effect: SessionsEffect) => {
    effects.push(effect)
    if (effect.type === "sessions.token.store") {
      state = { ...state, token: effect.token.accessToken, accessExpiresAt: effect.token.accessExpiresAt }
    }
    if (effect.type === "sessions.session.clear") state = { ...anonymous }
  }
  const renewToken = async (refreshToken: string) => {
    sent.push(refreshToken)
    return response
  }
  const adapter = makeFreshToken({ session: () => state, now: () => now, renewToken, run })
  return { ...adapter, sent, effects, state: () => state, advance: (ms: number) => { now += ms } }
}

describe("makeFreshToken", () => {
  describe("fresh", () => {
    it("returns an empty token without renewing for an anonymous session", async () => {
      const { fresh, sent } = setup(anonymous)
      expect(await fresh()).toBe("")
      expect(sent).toEqual([])
    })
    it("returns the current token without renewing when it is far from its expiration", async () => {
      const { fresh, sent } = setup(identified(FAR))
      expect(await fresh()).toBe("old.token")
      expect(sent).toEqual([])
    })
    it("renews a token close to its expiration, runs the effect and returns the new token", async () => {
      const { fresh, sent, effects } = setup(identified(NEAR))
      expect(await fresh()).toBe("new.token")
      expect(sent).toEqual([ "refresh.token" ])
      expect(effects).toEqual([ { type: "sessions.token.store", token: renewed } ])
    })
    it("calls renewToken only once for two simultaneous calls", async () => {
      const { fresh, sent } = setup(identified(NEAR))
      const tokens = await Promise.all([ fresh(), fresh() ])
      expect(tokens).toEqual([ "new.token", "new.token" ])
      expect(sent).toEqual([ "refresh.token" ])
    })
    it("renews again once the previous renewal is over and a new expiration comes", async () => {
      const { fresh, sent, advance } = setup(identified(NEAR))
      await fresh()
      advance(290_000)
      await fresh()
      expect(sent).toEqual([ "refresh.token", "refresh.token" ])
    })
    it("runs the logout effects and returns an empty token when the renewal is refused", async () => {
      const { fresh, effects } = setup(identified(NEAR), unauthorized)
      expect(await fresh()).toBe("")
      expect(effects).toEqual([ { type: "sessions.session.clear" }, { type: "sessions.navigate", to: "/" } ])
    })
    it("keeps the session and returns the old token when the renewal fails otherwise", async () => {
      const { fresh, effects, state } = setup(identified(NEAR), serverError)
      expect(await fresh()).toBe("old.token")
      expect(effects).toEqual([])
      expect(state()).toEqual(identified(NEAR))
    })
    it("ignores a refused renewal when the refresh token changed in the meantime", async () => {
      let state: State = identified(NEAR)
      const effects: SessionsEffect[] = []
      const { fresh } = makeFreshToken({
        session: () => state,
        now: () => NOW,
        renewToken: async () => {
          state = { token: "other.token", refreshToken: "other.refresh", accessExpiresAt: FAR }
          return unauthorized
        },
        run: async effect => { effects.push(effect) },
      })
      expect(await fresh()).toBe("other.token")
      expect(effects).toEqual([])
    })
  })
  describe("renew", () => {
    it("calls renewToken even when the token is still valid", async () => {
      const { renew, sent } = setup(identified(FAR))
      expect(await renew()).toBe(true)
      expect(sent).toEqual([ "refresh.token" ])
    })
    it("returns false when the renewal fails", async () => {
      const { renew } = setup(identified(FAR), serverError)
      expect(await renew()).toBe(false)
    })
  })
})