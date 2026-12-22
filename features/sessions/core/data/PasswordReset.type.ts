import type { ConfirmedPassword } from "../shared/checkPassword"

export type PasswordReset = ConfirmedPassword & { email: string, code: string }