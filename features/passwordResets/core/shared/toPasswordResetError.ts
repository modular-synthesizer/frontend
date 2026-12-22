import type { Mapper } from "../../../shared/types/mapper.type"
import type { PasswordResetError } from "../data/PasswordResetError.type"
import type { IdentityError } from "../../../shared/http/identity.http"

export type ToPasswordResetErrorFct = Mapper<IdentityError, PasswordResetError>

export const toPasswordResetError: ToPasswordResetErrorFct = ({ status, code, errors }) => {
  if (code === "mailer/unavailable") return { field: "form", reason: "mailer" }
  if (status >= 500) return { field: "form", reason: "unknown" }

  if (code === "request/invalid" && errors.some(({ path }) => path === "email"))
    return { field: "email", reason: "format" }

  return { field: "form", reason: "unknown" }
}