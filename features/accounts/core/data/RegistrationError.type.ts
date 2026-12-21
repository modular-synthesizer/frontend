export type RegistrationError =
  | { field: "email", reason: "required" | "format" }
  | { field: "code", reason: "required" | "invalid" | "expired" | "exhausted" }
  | { field: "form", reason: "mailer" | "unknown" }