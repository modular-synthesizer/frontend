import { ko, ok, type Result } from "../../../shared/results/result"
import type { RegistrationError } from "../data/RegistrationError.type"
import { checkEmail } from "../../../shared/rules/checkEmail"

export type ValidateEmailFct = (rawEmail: string) => Result<string, RegistrationError[]>

export const validateEmail: ValidateEmailFct = rawEmail => {
  const email = checkEmail(rawEmail)
  return email.ok ? email : ko([email.error()])
}

export type ValidateCodeFct = (code: string) => Result<string, RegistrationError[]>

export const validateCode: ValidateCodeFct = code => {
  if (code === "") return ko([ { field: "code", reason: "required" } ])
  return ok(code)
}