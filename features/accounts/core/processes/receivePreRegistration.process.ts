import type { IdentityError } from "../../../shared/http/identity.http"
import type { NextRegistrationStep } from "../data/Registration.type"
import { type Result } from "../../../shared/results/result"
import { toRegistrationError } from "../shared/toRegistrationError"

export type ReceivePreRegistrationFct = (email: string, response: Result<void, IdentityError>) =>
  NextRegistrationStep

export const receivePreRegistration: ReceivePreRegistrationFct = (email, response) => {
  if (response.ok) return { step: { step: "code", email }, errors: [] }
  return { step: { step: "email" }, errors: [ toRegistrationError(response.error()) ] }
}