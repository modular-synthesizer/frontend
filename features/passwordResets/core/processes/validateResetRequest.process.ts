import { ko, type Result } from "../../../shared/results/result"
import type { PasswordResetError } from "../data/PasswordResetError.type"
import { checkEmail } from "../../../shared/rules/checkEmail"

export type ValidateResetRequestFct = (rawEmail: string) => Result<string, PasswordResetError[]>

export const validateResetRequest: ValidateResetRequestFct = rawEmail => {
  const email = checkEmail(rawEmail)
  return email.ok ? email : ko([ email.error() ])
}