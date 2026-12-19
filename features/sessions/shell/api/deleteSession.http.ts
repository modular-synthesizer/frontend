import type { IdentityError, IdentityRequest } from "../../../shared/http/identity.http"
import { ok, type Result } from "../../../shared/results/result"
import { identity } from "../../../shared/http/identity.nuxt.http"

export type DeleteSessionFct = (token: string) => Promise<Result<void, IdentityError>>

export const makeDeleteSession = (del: IdentityRequest): DeleteSessionFct => async accessToken =>
  (await del("/sessions/current", {}, accessToken))
    .flatMap(() => ok<void, IdentityError>(undefined))

export const deleteSession = makeDeleteSession(identity.del)