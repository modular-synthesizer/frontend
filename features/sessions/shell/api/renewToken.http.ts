import type { AccessToken } from "../../core/data/Session.type";
import { type Result } from "../../../shared/results/result";
import { identity } from "../../../shared/http/identity.nuxt.http";
import { parseAccessToken } from "../dto/Session.dto";
import type { IdentityError, IdentityRequest } from "../../../shared/http/identity.http";

export type RenewTokenFct = (refreshToken: string) => Promise<Result<AccessToken, IdentityError>>

type RenewTokenFactory = (post: IdentityRequest) => RenewTokenFct

export const makeRenewToken: RenewTokenFactory = post => async refreshToken => {
  return (await post("/sessions/current/token", { }, refreshToken))
    .flatMap(parseAccessToken)
}

export const renewToken: RenewTokenFct = makeRenewToken(identity.post)
