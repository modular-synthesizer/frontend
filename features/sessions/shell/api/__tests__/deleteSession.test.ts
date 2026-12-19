import { describe, expect, it } from "vitest"
import { ko, ok, type Result } from "../../../../shared/results/result"
import type { IdentityError, IdentityRequest } from "../../../../shared/http/identity.http"
import { makeDeleteSession } from "../deleteSession.http"

type Call = { path: string, body: Record<string, unknown>, bearer?: string }

const fakeDel = (response: Result<unknown, IdentityError>) => {
  const calls: Call[] = []
  const del: IdentityRequest = async (path, body, bearer) => {
    calls.push({ path, body, bearer })
    return response
  }
  return { del, calls }
}

const run = async (response: Result<unknown, IdentityError>) => {
  const { del, calls } = fakeDel(response)
  const result = await makeDeleteSession(del)("access.token")
  return { result, calls }
}

describe("deleteSession", () => {
  it("sends only one request to DELETE /sessions/current with the access token as bearer", async () => {
    const { calls } = await run(ok(undefined))
    expect(calls).toStrictEqual([ { path: "/sessions/current", body: {}, bearer: "access.token" } ])
  })
  it("translates an OK empty response correctly", async () => {
    const { result } = await run(ok(undefined))
    expect(result).toEqual(ok(undefined))
  })
  it("translates an OK response with a body correctly", async () => {
    const { result } = await run(ok({ foo: "bar" }))
    expect(result).toEqual(ok(undefined))
  })
  it("forwards an error response untouched", async () => {
    const error = ko<unknown, IdentityError>({ status: 401, code: "unauthorized", errors: [] })
    const { result } = await run(error)
    expect(result).toEqual(error)
  })
})
