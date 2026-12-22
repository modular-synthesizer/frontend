import type { IdentityError } from "../../../shared/http/identity.http"
import type { Mapper } from "../../../shared/types/mapper.type"
import type { ResetError } from "../data/ResetError.type"

export type ToResetErrorFct = Mapper<IdentityError, ResetError>

const fromInvalidRequest: Mapper<IdentityError["errors"], ResetError> = errors => {
  if (errors.some(({ path }) => path === "code")) return { field: "code", reason: "invalid" }
  if (errors.some(({ path }) => path === "password")) return { field: "password", reason: "length" }
  return { field: "form", reason: "unknown" }
}

export const toResetError: ToResetErrorFct = ({ status, code, errors }) => {
  if (status >= 500) return { field: "form", reason: "unknown" }

  switch (code) {
    case "password-reset/invalid-code":
      return { field: "code", reason: "invalid" }
    case "password-reset/code-expired":
      return { field: "code", reason: "expired" }
    case "password-reset/code-exhausted":
      return { field: "code", reason: "exhausted" }
    case "request/invalid":
      return fromInvalidRequest(errors)
    default:
      return { field: "form", reason: "unknown" }
  }
}