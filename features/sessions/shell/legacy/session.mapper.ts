import type { Mapper } from "../../../shared/types/mapper.type";
import type { Session } from "../../core/data/Session.type";
import type { Session as LegacySession } from "~/types/authentication/Session";

export const toLegacySession: Mapper<Session, LegacySession> = session => ({
  id: "",
  token: session.accessToken,
  admin: false,
  rights: session.permissions.map(r => ({ id: "", label: r})),
  refreshToken: session.refreshToken,
  accessExpiresAt: session.accessExpiresAt,
  account: {
    id: session.account.id,
    username: session.account.username,
    email: ""
  }
})