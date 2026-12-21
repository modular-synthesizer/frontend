import type { RunEffectFct } from "../../../shared/facts"
import { renewToken, type RenewTokenFct } from "../api/renewToken.http"
import type { SessionsEffect } from "../../core/data/Effect.type"
import { needsRenewal } from "../../core/shared/needsRenewal"
import { receiveRenewal } from "../../core/processes/receiveRenewal.process"
import { runEffect } from "../effect"

export type FreshTokenPorts = {
  session: () => { token: string, refreshToken: string, accessExpiresAt: number },
  now: () => number,
  renewToken: RenewTokenFct,
  run: RunEffectFct<SessionsEffect>,
}
export type FreshTokenFactory = (ports: FreshTokenPorts) => { fresh: () => Promise<string>, renew: () => Promise<boolean> }

export const makeFreshToken: FreshTokenFactory = ({ session, now, renewToken, run }) => {
  let pending: Promise<boolean> | null = null

  const renewOnce = async (): Promise<boolean> => {
    const sent = session().refreshToken
    const response = await renewToken(sent)
    const { effects } = receiveRenewal(sent, session().refreshToken, response)
    for (const effect of effects) await run(effect)
    return response.ok
  }

  const renew = (): Promise<boolean> => {
    pending ??= renewOnce().finally(() => { pending = null })
    return pending
  }

  const fresh = async (): Promise<string> => {
    if (session().token === "") return ""
    if (needsRenewal(session().accessExpiresAt, now())) await renew()
    return session().token
  }

  return { fresh, renew }
}

export const freshToken = makeFreshToken({
  session: () => {
    const { token, refreshToken, accessExpiresAt } = useSession()
    return { token, refreshToken, accessExpiresAt }
  },
  now: () => Date.now(),
  renewToken,
  run: runEffect,
})