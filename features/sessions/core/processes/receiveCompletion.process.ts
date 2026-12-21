import type { IdentityError } from "../../../shared/http/identity.http"
import type { Result } from "../../../shared/results/result"
import type { Facts } from "../../../shared/facts"
import type { SessionsEffect } from "../data/Effect.type"
import type { Session } from "../data/Session.type"
import type { CompletionError } from "../data/CompletionError.type"
import { toCompletionError } from "../shared/toCompletionError"

type CompletionFacts = Facts<SessionsEffect> & { errors: CompletionError[] }

export type ReceiveCompletionFct = (response: Result<Session, IdentityError>) => CompletionFacts

export const receiveCompletion: ReceiveCompletionFct = response => {
  if (response.ok) return {
    errors: [],
    effects: [
      { type: "sessions.session.store", session: response.orNull() },
      { type: "sessions.navigate", to: "/" }
    ]
  }
  return { errors: [ toCompletionError(response.error()) ], effects: [] }
}