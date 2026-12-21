import { describe, expect, it } from "vitest"
import type { AccessToken, Session } from "../../core/data/Session.type"
import type { SessionsEffect } from "../../core/data/Effect.type"
import { makeRunEffect, type SessionPorts } from "../effect"
import { ko, ok, type Result } from "../../../shared/results/result"
import type { IdentityError } from "~/features/shared/http/identity.http"

type Call = [ port: keyof SessionPorts, argument?: unknown ]

const createPorts = (response: Result<void, IdentityError> = ok(undefined)) => {
  const calls: Call[] = []
  const ports: SessionPorts = {
    store: session => { calls.push([ "store", session ]) },
    storeToken: token => { calls.push([ "storeToken", token ]) },
    navigate: to => { calls.push([ "navigate", to ]) },
    clear: () => { calls.push([ "clear" ]) },
    deleteSession: async token => { calls.push([ "deleteSession", token ]); return response },
  }
  return { ports, calls }
}

const account = { id: "3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e", username: "testuser" }

describe("makeRunEffect", () => {
  it("runs the storage effect", async () => {
    const session: Session = {
      accessToken: "access.token",
      accessExpiresAt: 1797156300000,
      refreshToken: "refresh.token",
      refreshExpiresAt: 1797760800000,
      account,
      permissions: [],
    }
    const { ports, calls } = createPorts()
    await makeRunEffect(ports)({ type: "sessions.session.store", session })
    expect(calls).toEqual([ [ "store", session ] ])
  })
  it("runs the navigation effect", async () => {
    const { ports, calls } = createPorts()
    await makeRunEffect(ports)({ type: "sessions.navigate", to: "/synthesizers" })
    expect(calls).toEqual([ [ "navigate", "/synthesizers" ] ])
  })
  it("runs the deletion effect with its token", async () => {
    const { ports, calls } = createPorts()
    await makeRunEffect(ports)({ type: "sessions.session.delete", token: "test.token" })
    expect(calls).toEqual([ [ "deleteSession", "test.token" ] ])
  })
  it("ignores a failed deletion", async () => {
    const { ports, calls } = createPorts(ko({ status: 500, code: "unknown", errors: [] }))
    await expect(makeRunEffect(ports)({ type: "sessions.session.delete", token: "test.token" })).resolves.toBeUndefined()
    expect(calls).toEqual([ [ "deleteSession", "test.token" ] ])
  })
  it("runs the clear effect", async () => {
    const { ports, calls } = createPorts()
    await makeRunEffect(ports)({ type: "sessions.session.clear" })
    expect(calls).toEqual([ [ "clear" ] ])
  })
  it("runs the token storage effect", async () => {
    const token: AccessToken = {
      accessToken: "access.token",
      accessExpiresAt: 1797156300000,
      account,
      permissions: [],
    }
    const { ports, calls } = createPorts()
    await makeRunEffect(ports)({ type: "sessions.token.store", token })
    expect(calls).toEqual([ [ "storeToken", token ] ])
  })
  it("fails with an unknown effect", async () => {
    const { ports, calls } = createPorts()
    const effect = { type: "unknown.type" } as unknown as SessionsEffect
    await expect(makeRunEffect(ports)(effect)).rejects.toThrow(JSON.stringify("unknown.type"))
    expect(calls).toEqual([])
  })
})