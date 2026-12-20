export type CompletionError =
  | { field: "username", reason: "required" | "format" | "taken" }
  | { field: "password", reason: "required" | "length" }
  | { field: "password_confirmation", reason: "required" | "confirmation" }
  | { field: "form", reason: "expired" | "unknown" }
