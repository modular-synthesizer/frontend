import { type Result } from "../../../shared/results/result"
import { identity } from "../../../shared/http/identity.nuxt.http"
import type { IdentityError, IdentityRequest } from "../../../shared/http/identity.http"
import { parseConfirmation } from "../dto/Confirmation.dto"
import type { Confirmation } from "../../core/data/Registration.type"

export type ConfirmRegistrationFct = (email: string, code: string) => Promise<Result<Confirmation, IdentityError>>

type ConfirmRegistrationFactory = (post: IdentityRequest) => ConfirmRegistrationFct

export const makeConfirmRegistration: ConfirmRegistrationFactory = post => async (email, code) => {
  return (await post("/registrations/confirmation", { email, code }))
    .flatMap(parseConfirmation)
}

export const confirmRegistration: ConfirmRegistrationFct = makeConfirmRegistration(identity.post)
