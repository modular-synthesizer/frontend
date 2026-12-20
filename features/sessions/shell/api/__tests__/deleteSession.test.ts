import { describe, expect, it } from "vitest"
import { ko, ok, type Result } from "../../../../shared/results/result"
import type { IdentityError } from "../../../../shared/http/identity.http"
import { makeDeleteSession } from "../deleteSession.http"
import { identityRecorder } from "../../../../shared/http/__tests__/utils/identityRecorder"

const run = async (response: Result<unknown, IdentityError>) => {
  const { requester, calls } = identityRecorder(response)
  const result = await makeDeleteSession(requester)("access.token")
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
