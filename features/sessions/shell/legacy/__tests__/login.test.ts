import { describe, expect, it } from "vitest";
import type { Session } from "../../../core/data/Session.type";
import { makeLogin } from "../login.adapter";
import { type CreateSessionFct } from "../../api/createSession.http";
import type { Credentials } from "../../../core/data/Credentials.type";
import { ko, ok } from "../../../../shared/results/result";
import type { SessionsEffect } from "../../../core/data/Effect.type";

const session: Session = {
  accessToken: "access.token",
  accessExpiresAt: 1797156300000,
  refreshToken: "refresh.token",
  refreshExpiresAt: 1797760800000,
  account: { id: "3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e", username: "testuser" },
  permissions: [ "accounts:read" ],
}

const email = "test@test.com"

const createLogin = () => {
  const creations: Credentials[] = []
  const process: CreateSessionFct = async credentials => {
    creations.push(credentials)
    return ok(session)
  }
  const journal: string[] = []
  const run = async (effect: SessionsEffect) => {
    journal.push(`start:${effect.type}`)
    await new Promise(resolve => setTimeout(resolve, 0))
    journal.push(`end:${effect.type}`)
  }

  return { creations, run, journal, process }
}

describe("makeLoginAdapter", () => {
  it("Returns an error for an invalid form input", async () => {
    const { run, journal, process, creations } = createLogin()
    const login = makeLogin(process, run)
    const errors = await login({ email: "", password: "password" })

    expect(errors).toEqual([ { field: "email", reason: "required" } ])
    expect(journal).toEqual([])
    expect(creations).toEqual([])
  })
  it("calls the creation with the validated credentials, then triggers both effects in the correct order", async () => {
    const { journal, process, run, creations } = createLogin()
    const login = makeLogin(process, run)
    const errors = await login({ email: `  ${email} `, password: "password" })

    expect(errors).toEqual([])
    expect(creations).toEqual([ { email, password: "password" } ])
    expect(journal).toEqual([
      "start:sessions.session.store",
      "end:sessions.session.store",
      "start:sessions.navigate",
      "end:sessions.navigate",
    ])
  })
  it("returns the correct error if the underlying request fails", async () => {
    const { run, journal } = createLogin()
    const failing: CreateSessionFct = async () =>
      ko({ status: 401, code: "session/invalid-credentials", errors: [] })
    const login = makeLogin(failing, run)
    const errors = await login({ email, password: "password" })

    expect(errors).toEqual([ { field: "form", reason: "invalid" } ])
    expect(journal).toEqual([])
  })
  it("lets the rejection of the session creation go through", async () => {
    const { run, journal } = createLogin()
    const failure = new Error("network down")
    const rejecting: CreateSessionFct = async () => { throw failure }
    const login = makeLogin(rejecting, run)

    await expect(login({ email, password: "password" })).rejects.toBe(failure)
    expect(journal).toEqual([])
  })
})