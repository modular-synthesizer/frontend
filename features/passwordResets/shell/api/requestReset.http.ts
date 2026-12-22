import { identity } from "../../../shared/http/identity.nuxt.http"
import type { IdentityError, IdentityRequest } from "../../../shared/http/identity.http"
import { ok, type Result } from "../../../shared/results/result"

export type RequestResetFct = (email: string) => Promise<Result<void, IdentityError>>

type RequestResetFactory = (post: IdentityRequest) => RequestResetFct

export const makeRequestReset: RequestResetFactory = post => async email => {
  return (await post("/password-resets", { email }))
    .flatMap(() => ok(undefined))
}

export const requestReset: RequestResetFct = makeRequestReset(identity.post)
