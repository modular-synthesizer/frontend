import type { Profile } from "../../core/data/Profile.type"
import type { Session } from "../../core/data/Session.type"
import type { IdentityError, IdentityRequest } from "../../../shared/http/identity.http"
import { identity } from "../../../shared/http/identity.nuxt.http"
import type { Result } from "../../../shared/results/result"
import { parseSession } from "../dto/Session.dto"

export type CompleteRegistrationFct = (completionToken: string, profile: Profile) =>
  Promise<Result<Session, IdentityError>>

type CompleteRegistrationFactory = (post: IdentityRequest) => CompleteRegistrationFct

export const makeCompleteRegistration: CompleteRegistrationFactory = post =>
  async (completionToken, { username, password }) => {
    return (await post("/registrations/completion", { username, password }, completionToken))
      .flatMap(parseSession)
  }

export const completeRegistration: CompleteRegistrationFct = makeCompleteRegistration(identity.post)