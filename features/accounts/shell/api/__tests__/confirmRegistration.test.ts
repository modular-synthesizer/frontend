import { describe, expect, it } from "vitest"
import { ko, ok, type Result } from "../../../../shared/results/result"
import type { IdentityError } from "../../../../shared/http/identity.http"
import { makeConfirmRegistration } from "../confirmRegistration.http"
import { identityRecorder } from "../../../../shared/http/__tests__/utils/identityRecorder"

const email = "jdoe@example.com"
const code = "ABCD-1234"
const payload = { completionToken: "completion.token", expiresAt: "2026-12-20T11:00:00Z" }

const run = async (response: Result<unknown, IdentityError>) => {
  const { requester, calls } = identityRecorder(response)
  const result = await makeConfirmRegistration(requester)(email, code)
  return { result, calls }
}

describe("makeConfirmRegistration", () => {
  it("posts the email and the code to /registrations/confirmation", async () => {
    const { calls } = await run(ok(payload))
    expect(calls).toStrictEqual([ { path: "/registrations/confirmation", body: { email, code }, bearer: undefined } ])
  })
  it("returns the parsed confirmation on success", async () => {
    const { result } = await run(ok(payload))
    expect(result.orNull()).toEqual({ completionToken: "completion.token", expiresAt: 1797764400000 })
  })
  it("passes the error through unchanged", async () => {
    const error = { status: 400, code: "registration/invalid-code", errors: [] }
    const { result } = await run(ko(error))
    expect(result.error()).toEqual(error)
  })
})