import type { IdentityError } from "../../../shared/http/identity.http"
import type { Mapper } from "../../../shared/types/mapper.type"
import type { CompletionError } from "../data/CompletionError.type"

export type ToCompletionErrorFct = Mapper<IdentityError, CompletionError>

const fromInvalidRequest: Mapper<IdentityError["errors"], CompletionError> = errors => {
  if (errors.some(({ path }) => path === "username")) return { field: "username", reason: "format" }
  if (errors.some(({ path }) => path === "password")) return { field: "password", reason: "length" }
  return { field: "form", reason: "unknown" }
}

export const toCompletionError: ToCompletionErrorFct = ({ status, code, errors }) => {
  if (status >= 500) return { field: "form", reason: "unknown" }

  switch (code) {
    case "account/username-taken":
      return { field: "username", reason: "taken" }
    case "registration/invalid-completion-token":
      return { field: "form", reason: "expired" }
    case "request/invalid":
      return fromInvalidRequest(errors)
    default:
      return { field: "form", reason: "unknown" }
  }
}