import type { PasswordReset } from "../../core/data/PasswordReset.type"
import type { Session } from "../../core/data/Session.type"
import type { IdentityError, IdentityRequest } from "../../../shared/http/identity.http"
import { identity } from "../../../shared/http/identity.nuxt.http"
import type { Result } from "../../../shared/results/result"
import { parseSession } from "../dto/Session.dto"

export type CompleteResetFct = (reset: PasswordReset) => Promise<Result<Session, IdentityError>>

type CompleteResetFactory = (post: IdentityRequest) => CompleteResetFct

export const makeCompleteReset: CompleteResetFactory = post => async ({ email, code, password }) => {
  return (await post("/password-resets/completion", { email, code, password }))
    .flatMap(parseSession)
}

export const completeReset: CompleteResetFct = makeCompleteReset(identity.post)