import { ko, ok, type Result } from "../../../shared/results/result"
import { EMAIL_FORMAT } from "../../../shared/data/Constants"
import type { RegistrationError } from "../data/RegistrationError.type"

export type ValidateEmailFct = (rawEmail: string) => Result<string, RegistrationError[]>

export const validateEmail: ValidateEmailFct = rawEmail => {
  const email = rawEmail.trim()
  const errors: RegistrationError[] = []
  if (email === "") errors.push({ field: "email", reason: "required" })
  else if (!EMAIL_FORMAT.test(email)) errors.push({ field: "email", reason: "format" })
  return errors.length ? ko(errors) : ok(email)
}

export type ValidateCodeFct = (code: string) => Result<string, RegistrationError[]>

export const validateCode: ValidateCodeFct = code => {
  if (code === "") return ko([ { field: "code", reason: "required" } ])
  return ok(code)
}