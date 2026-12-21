import type { Credentials } from "../../core/data/Credentials.type";
import type { Session } from "../../core/data/Session.type";
import { type Result } from "../../../shared/results/result";
import { identity } from "../../../shared/http/identity.nuxt.http";
import { parseSession } from "../dto/Session.dto";
import type { IdentityError, IdentityRequest } from "../../../shared/http/identity.http";

export type CreateSessionFct = (credentials: Credentials) => Promise<Result<Session, IdentityError>>

type CreateSessionFactory = (post: IdentityRequest) => CreateSessionFct

export const makeCreateSession: CreateSessionFactory = post => async ({ email, password }) => {
  return (await post("/sessions", { email, password }))
    .flatMap(parseSession)
}

export const createSession: CreateSessionFct = makeCreateSession(identity.post)
