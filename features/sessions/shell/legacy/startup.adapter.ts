import type { RunEffectFct } from "../../../shared/facts"
import type { SessionsEffect } from "../../core/data/Effect.type"
import { isAuthenticated } from "../../core/shared/isAuthenticated"
import { isLegacySession } from "../../core/shared/isLegacySession"
import { runEffect } from "../effect"
import { freshToken } from "./freshToken.adapter"

export type StartupPorts = {
  session: () => { token: string, refreshToken: string },
  fresh: () => Promise<string>,
  run: RunEffectFct<SessionsEffect>,
}

export type StartupAdapterFct = () => Promise<void>

export type StartupAdapterFactory = (ports: StartupPorts) => StartupAdapterFct

export const makeStartup: StartupAdapterFactory = ({ session, fresh, run }) => async () => {
  const { token, refreshToken } = session()
  if (isLegacySession(token, refreshToken)) return run({ type: "sessions.session.clear" })
  if (isAuthenticated(token)) await fresh()
}

export const startupAdapter = makeStartup({
  session: () => {
    const { token, refreshToken } = useSession()
    return { token, refreshToken }
  },
  fresh: freshToken.fresh,
  run: runEffect,
})