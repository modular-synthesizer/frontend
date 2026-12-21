import type { EmailError } from "../data/EmailError.type"
import { ko, ok, type Result } from "../results/result"
import { EMAIL_FORMAT } from "../data/Constants"

export type CheckEmailFct = (rawEmail: string) => Result<string, EmailError>

export const checkEmail: CheckEmailFct = rawEmail => {
  const email = rawEmail.trim()
  if (email === "") return ko({ field: "email", reason: "required" })
  if (!EMAIL_FORMAT.test(email)) return ko({ field: "email", reason: "format" })
  return ok(email)
}