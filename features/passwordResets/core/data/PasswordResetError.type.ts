import type { EmailError } from "../../../shared/data/EmailError.type"

export type PasswordResetError =
  | EmailError
  | { field: "form", reason: "mailer" | "unknown" }