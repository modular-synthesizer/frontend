import { EMAIL_FORMAT } from "../../../shared/data/Constants";
import { ko, ok, type Result } from "../../../shared/results/result";
import type { Credentials } from "../data/Credentials.type";
import type { LoginError } from "../data/LoginError.type";

export type ValidateCredentialsFct = (credentials: Credentials) => Result<Credentials, LoginError[]>

export const validateCredentials: ValidateCredentialsFct = ({ email: rawEmail, password }) => {
  const errors: LoginError[] = []
  const email = rawEmail.trim()

  if (email === "") errors.push({ field: "email", reason: "required" })
  else if (!email.match(EMAIL_FORMAT)) errors.push({ field: "email", reason: "format" })

  if (password === "") errors.push({ field: "password", reason: "required" })

  return errors.length ? ko(errors) : ok({ email: email, password })
}