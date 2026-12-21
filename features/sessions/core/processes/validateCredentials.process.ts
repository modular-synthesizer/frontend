import { checkEmail } from "../../../shared/rules/checkEmail";
import { ko, ok, type Result } from "../../../shared/results/result";
import type { Credentials } from "../data/Credentials.type";
import type { LoginError } from "../data/LoginError.type";

export type ValidateCredentialsFct = (credentials: Credentials) => Result<Credentials, LoginError[]>

export const validateCredentials: ValidateCredentialsFct = ({ email: rawEmail, password }) => {
  const errors: LoginError[] = []
  const email = checkEmail(rawEmail)

  if (!email.ok) errors.push(email.error())

  if (password === "") errors.push({ field: "password", reason: "required" })

  return errors.length ? ko(errors) : ok({ email: email.or(""), password })
}