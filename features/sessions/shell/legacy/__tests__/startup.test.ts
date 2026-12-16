import { describe, expect, it } from "vitest"
import type { SessionsEffect } from "../../../core/data/Effect.type"
import { makeStartup, type StartupPorts } from "../startup.adapter"

type State = ReturnType<StartupPorts["session"]>

const setup = (state: State) => {
  const effects: SessionsEffect[] = []
  let freshCalls = 0
  const startup = makeStartup({
    session: () => state,
    fresh: async () => { freshCalls++; return state.token },
    run: async effect => { effects.push(effect) },
  })
  return { startup, effects, freshCalls: () => freshCalls }
}

describe("makeStartup", () => {
  it("clears a legacy session without renewing it", async () => {
    const { startup, effects, freshCalls } = setup({ token: "ruby.token", refreshToken: "" })
    await startup()
    expect(effects).toEqual([ { type: "sessions.session.clear" } ])
    expect(freshCalls()).toBe(0)
  })
  it("asks for a fresh token with an identity session", async () => {
    const { startup, effects, freshCalls } = setup({ token: "access.token", refreshToken: "refresh.token" })
    await startup()
    expect(effects).toEqual([])
    expect(freshCalls()).toBe(1)
  })
  it("does nothing with an anonymous session", async () => {
    const { startup, effects, freshCalls } = setup({ token: "", refreshToken: "" })
    await startup()
    expect(effects).toEqual([])
    expect(freshCalls()).toBe(0)
  })
})