import { describe, expect, it } from "vitest"
import { ko, ok, type Result } from "../../../../shared/results/result"
import type { IdentityError } from "../../../../shared/http/identity.http"
import { makePreRegister } from "../preRegister.http"
import { identityRecorder } from "../../../../shared/http/__tests__/utils/identityRecorder"

const email = "jdoe@example.com"

const run = async (response: Result<unknown, IdentityError>) => {
  const { requester, calls } = identityRecorder(response)
  const result = await makePreRegister(requester)(email)
  return { result, calls }
}

describe("makePreRegister", () => {
  it("posts the email to /registrations without a bearer", async () => {
    const { calls } = await run(ok(""))
    expect(calls).toStrictEqual([ { path: "/registrations", body: { email }, bearer: undefined } ])
  })
  it("returns ok on success", async () => {
    const { result } = await run(ok(""))
    expect(result.error()).toBeNull()
    expect(result.orNull()).toBeUndefined()
  })
  it("passes the error through unchanged", async () => {
    const error = { status: 503, code: "mailer/unavailable", errors: [] }
    const { result } = await run(ko(error))
    expect(result.error()).toEqual(error)
  })
})