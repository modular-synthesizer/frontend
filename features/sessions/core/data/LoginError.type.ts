export type LoginError =
  | { field: "email", reason: "required" | "format" }
  | { field: "password", reason: "required" }
  | { field: "form", reason: "invalid" | "unknown" }