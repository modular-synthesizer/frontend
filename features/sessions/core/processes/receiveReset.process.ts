import type { Facts } from "../../../shared/facts"
import type { SessionsEffect } from "../data/Effect.type"
import type { ResetError } from "../data/ResetError.type"
import type { Result } from "../../../shared/results/result"
import type { Session } from "../data/Session.type"
import type { IdentityError } from "../../../shared/http/identity.http"
import { toResetError } from "../shared/toResetError"

type ResetFacts = Facts<SessionsEffect> & { errors: ResetError[] }

export type ReceiveResetFct = (response: Result<Session, IdentityError>) => ResetFacts

export const receiveReset: ReceiveResetFct = response => {
  if (response.ok) return {
    effects: [
      { type: "sessions.session.store", session: response.orNull() },
      { type: "sessions.navigate", to: "/" },
    ],
    errors: []
  }
  return { effects: [], errors: [ toResetError(response.error()) ] }
}