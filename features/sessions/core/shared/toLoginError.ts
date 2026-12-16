import type { IdentityError } from "../../../shared/http/identity.http"
import type { Mapper } from "../../../shared/types/mapper.type"
import type { LoginError } from "../data/LoginError.type"

export const toLoginError: Mapper<IdentityError, LoginError> = ({ status, code, errors }) => {
  if (status >= 500) return { field: "form", reason: "unknown" }

  switch (code) {
    case "session/invalid-credentials":
      return { field: "form", reason: "invalid" }
    case "request/invalid":
      return errors.some(({ path }) => path === "email")
        ? { field: "email", reason: "format" }
        : { field: "form", reason: "invalid" }
    default:
      return { field: "form", reason: "unknown" }
  }
}