import type { PasswordResetError } from "./PasswordResetError.type"

export type PasswordResetStep =
  | { step: "email" }
  | { step: "code", email: string }

export type NextPasswordResetStep = { step: PasswordResetStep, errors: PasswordResetError[] }