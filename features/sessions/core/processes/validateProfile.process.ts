import { ko, ok, type Result } from "../../../shared/results/result"
import type { CompletionError } from "../data/CompletionError.type"
import type { Profile } from "../data/Profile.type"
import { USERNAME_FORMAT } from "../data/Constants"
import { checkPassword } from "../shared/checkPassword"

export type ValidateProfileFct = (profile: Profile) => Result<Profile, CompletionError[]>

export const validateProfile: ValidateProfileFct = profile => {
  const errors: CompletionError[] = []
  const { password, password_confirmation, username } = profile

  if (username === "") errors.push({ field: "username", reason: "required" })
  else if (!username.match(USERNAME_FORMAT)) errors.push({ field: "username", reason: "format" })

  errors.push(...checkPassword({ password, password_confirmation }))

  return errors.length ? ko(errors) : ok(profile)
}
