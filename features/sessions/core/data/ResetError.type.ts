import type { PasswordError } from "../shared/checkPassword"

export type ResetError =
  | { field: "code", reason: "required" | "invalid" | "expired" | "exhausted" }
  | PasswordError
  | { field: "form", reason: "unknown" }