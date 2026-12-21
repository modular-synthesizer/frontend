import { ko, ok, type Result } from "../../../shared/results/result"
import type { CompletionError } from "../data/CompletionError.type"
import type { Profile } from "../data/Profile.type"
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH, USERNAME_FORMAT } from "../data/Constants"

export type ValidateProfileFct = (profile: Profile) => Result<Profile, CompletionError[]>

export const validateProfile: ValidateProfileFct = profile => {
  const errors: CompletionError[] = []
  const { password, password_confirmation, username } = profile

  if (username === "") errors.push({ field: "username", reason: "required" })
  else if (!username.match(USERNAME_FORMAT)) errors.push({ field: "username", reason: "format" })

  if (password === "") errors.push({ field: "password", reason: "required" })
  else if (password.length < PASSWORD_MIN_LENGTH || password.length > PASSWORD_MAX_LENGTH)
    errors.push({ field: "password", reason: "length" })

  if (password_confirmation === "") errors.push({ field: "password_confirmation", reason: "required" })
  else if (password !== "" && password_confirmation !== password)
    errors.push({ field: "password_confirmation", reason: "confirmation" })

  return errors.length ? ko(errors) : ok(profile)
}
