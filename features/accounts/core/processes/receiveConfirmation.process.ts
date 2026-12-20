import type { Result } from "../../../shared/results/result"
import type { Confirmation, NextRegistrationStep } from "../data/Registration.type"
import type { IdentityError } from "../../../shared/http/identity.http"
import { toRegistrationError } from "../shared/toRegistrationError"

export type ReceiveConfirmationFct = (email: string, response: Result<Confirmation, IdentityError>) =>
  NextRegistrationStep

export const receiveConfirmation: ReceiveConfirmationFct = (email, response) => {
  if (response.ok) {
    const { expiresAt, completionToken } = response.orNull()
    return { step: { step: "profile", email, expiresAt, completionToken }, errors: [] }
  }
  return { step: { step: "code", email }, errors: [ toRegistrationError(response.error()) ] }
}