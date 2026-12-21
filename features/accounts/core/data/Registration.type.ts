import type { RegistrationError } from "./RegistrationError.type"

export type RegistrationStep =
  | { step: "email" }
  | { step: "code", email: string }
  | { step: "profile", email: string, completionToken: string, expiresAt: number }

export type Confirmation = {
  completionToken: string
  expiresAt: number
}

export type NextRegistrationStep = { step: RegistrationStep, errors: RegistrationError[] }