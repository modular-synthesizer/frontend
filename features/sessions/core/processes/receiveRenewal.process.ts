import type { IdentityError } from "../../../shared/http/identity.http";
import type { Facts } from "../../../shared/facts";
import type { SessionsEffect } from "../data/Effect.type";
import type { AccessToken } from "../data/Session.type";
import type { Result } from "../../../shared/results/result";

export type ReceiveRenewalFct = (
  sent: string, current: string, response: Result<AccessToken, IdentityError>
) => Facts<SessionsEffect>

export const receiveRenewal: ReceiveRenewalFct = (sent, current, response) => {
  if (sent !== current) return { effects: [] }
  if (response.ok) {
    return { effects: [ { type: "sessions.token.store", token: response.orNull() } ] }
  }
  else {
    const error = response.error()
    if (error.status === 401) {
      return {
        effects: [
          { type: "sessions.session.clear" }, { type: "sessions.navigate", to: "/" }
        ]
      }
    }
  }
  return { effects: [] }
}