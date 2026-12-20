import type { IdentityError } from "../../../shared/http/identity.http"
import type { Mapper } from "../../../shared/types/mapper.type"
import type { RegistrationError } from "../data/RegistrationError.type"

const fromInvalidRequest: Mapper<IdentityError["errors"], RegistrationError> = errors => {
  if (errors.some(({ path }) => path === "email")) return { field: "email", reason: "format" }
  if (errors.some(({ path }) => path === "code")) return { field: "code", reason: "invalid" }
  return { field: "form", reason: "unknown" }
}

export const toRegistrationError: Mapper<IdentityError, RegistrationError> = ({ status, code, errors }) => {
  if (code === "mailer/unavailable") return { field: "form", reason: "mailer" }
  if (status >= 500) return { field: "form", reason: "unknown" }

  switch (code) {
    case "registration/invalid-code":
      return { field: "code", reason: "invalid" }
    case "registration/code-expired":
      return { field: "code", reason: "expired" }
    case "registration/code-exhausted":
      return { field: "code", reason: "exhausted" }
    case "request/invalid":
      return fromInvalidRequest(errors)
    default:
      return { field: "form", reason: "unknown" }
  }
}