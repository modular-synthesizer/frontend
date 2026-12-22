import { describe, expect, it } from "vitest"
import { ko, ok, type Result } from "../../../../shared/results/result"
import type { IdentityError } from "../../../../shared/http/identity.http"
import { makeRequestReset } from "../requestReset.http"
import { identityRecorder } from "../../../../shared/http/__tests__/utils/identityRecorder"

const email = "test@email.com"

const run = async (response: Result<unknown, IdentityError>) => {
  const { requester, calls } = identityRecorder(response)
  const result = await makeRequestReset(requester)(email)
  return { result, calls }
}

describe("makeRequestReset", () => {
  it("posts only the email to /password-resets, without a bearer", async () => {
    const { calls } = await run(ok(undefined))
    expect(calls).toStrictEqual([ { path: "/password-resets", body: { email }, bearer: undefined } ])
  })
  it("returns an empty ok on success, whatever the response body", async () => {
    const { result } = await run(ok({ foo: "bar" }))
    expect(result).toEqual(ok(undefined))
  })
  it("forwards an error untouched", async () => {
    const error = ko<unknown, IdentityError>({
      status: 503,
      code: "mailer/unavailable",
      errors: [ { path: "email", message: "format" } ],
    })
    const { result } = await run(error)
    expect(result).toEqual(error)
  })
})