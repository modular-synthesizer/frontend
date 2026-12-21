import { identity } from "../../../shared/http/identity.nuxt.http"
import type { IdentityError, IdentityRequest } from "../../../shared/http/identity.http"
import { ok, type Result } from "../../../shared/results/result"

export type PreRegisterFct = (email: string) => Promise<Result<void, IdentityError>>

type PreRegisterFactory = (post: IdentityRequest) => PreRegisterFct

export const makePreRegister: PreRegisterFactory = post => async email => {
  return (await post("/registrations", { email }))
    .flatMap(() => ok(undefined))
}

export const preRegister: PreRegisterFct = makePreRegister(identity.post)
