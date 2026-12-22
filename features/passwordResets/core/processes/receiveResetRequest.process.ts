import type { IdentityError } from "../../../shared/http/identity.http"
import type { NextPasswordResetStep } from "../data/PasswordResetStep.type"
import type { Result } from "../../../shared/results/result"
import { toPasswordResetError } from "../shared/toPasswordResetError"

export type ReceiveResetRequestFct = (email: string, response: Result<void, IdentityError>) =>
  NextPasswordResetStep

export const receiveResetRequest: ReceiveResetRequestFct = (email, response) => {
  if (response.ok) return { step: { step: "code", email }, errors: [] }

  return { step: { step: "email" }, errors: [ toPasswordResetError(response.error()) ] }
}