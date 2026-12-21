export type EmailError =
  | { field: "email", reason: "required" }
  | { field: "email", reason: "format" }