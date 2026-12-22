import { ko, ok, type Result } from "../../../shared/results/result"
import type { PasswordReset } from "../data/PasswordReset.type"
import type { ResetError } from "../data/ResetError.type"
import { checkPassword } from "../shared/checkPassword"

export type ValidateResetFct = (reset: PasswordReset) => Result<PasswordReset, ResetError[]>

export const validateReset: ValidateResetFct = reset => {
  const { code, password, password_confirmation } = reset
  const errors: ResetError[] = []
  if (code === "") errors.push({ field: "code", reason: "required" })
  errors.push(...checkPassword({ password, password_confirmation }))
  return errors.length ? ko(errors) : ok(reset)
}