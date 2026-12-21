import type { Mapper } from "../../../shared/types/mapper.type";
import type { AccessToken, Session } from "../../core/data/Session.type";
import type { Session as LegacySession } from "~/types/authentication/Session";
import type { LegacyToken } from "~/types/authentication/AccessToken";
import type { Right } from "~/types/permissions/Right";

export const toLegacyRights: Mapper<string[], Right[]> = permissions =>
  permissions.map(p => ({ id: "", label: p}))

export const toLegacySession: Mapper<Session, LegacySession> = session => ({
  id: "",
  token: session.accessToken,
  admin: false,
  rights: toLegacyRights(session.permissions),
  refreshToken: session.refreshToken,
  accessExpiresAt: session.accessExpiresAt,
  account: {
    id: session.account.id,
    username: session.account.username,
    email: ""
  }
})

export const toLegacyToken: Mapper<AccessToken, LegacyToken> = token => ({
  token: token.accessToken,
  rights: toLegacyRights(token.permissions),
  accessExpiresAt: token.accessExpiresAt,
  account: {
    username: token.account.username,
  }
})