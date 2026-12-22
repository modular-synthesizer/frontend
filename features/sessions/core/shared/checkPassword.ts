import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "../data/Constants"

export type PasswordError =
  | { field: "password", reason: "required" | "length" }
  | { field: "password_confirmation", reason: "required" | "confirmation" }

export type ConfirmedPassword = { password: string, password_confirmation: string }

export type CheckPasswordFct = (confirmedPassword: ConfirmedPassword) => PasswordError[]

export const checkPassword: CheckPasswordFct = ({ password, password_confirmation }) => {
  const errors: PasswordError[] = []
  if (password === "") errors.push({ field: "password", reason: "required" })
  else if (password.length < PASSWORD_MIN_LENGTH || password.length > PASSWORD_MAX_LENGTH)
    errors.push({ field: "password", reason: "length" })

  if (password_confirmation === "") errors.push({ field: "password_confirmation", reason: "required" })
  else if (password !== "" && password_confirmation !== password)
    errors.push({ field: "password_confirmation", reason: "confirmation" })

  return errors
}