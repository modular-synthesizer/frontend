import { z } from "zod"
import { zAccessToken, zSession } from "../../../shared/contracts/identity/generated/zod.gen"
import type { IdentityError } from "../../../shared/http/identity.http"
import { ko, ok, type Result } from "../../../shared/results/result"
import type { AccessToken, Session } from "../../core/data/Session.type"

const INVALID_TOKEN: IdentityError = { status: 500, code: "unknown", errors: [] }

const zClaims = z.object({
  sub: z.string(),
  username: z.string(),
  permissions: z.array(z.string()),
})

type Claims = z.infer<typeof zClaims>

const decodeSegment = (segment: string): unknown => {
  const base64 = segment.replace(/-/g, "+").replace(/_/g, "/")
  const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0))
  return JSON.parse(new TextDecoder().decode(bytes))
}

const zJwt = z.tuple([z.string(), z.string(), z.string()])

const readClaims = (jwt: string): Claims | null => {
  const segments = zJwt.safeParse(jwt.split("."))
  if (!segments.success) return null
  try {
    const claims = zClaims.safeParse(decodeSegment(segments.data[1]))
    return claims.success ? claims.data : null
  } catch {
    return null
  }
}

type SessionParserFct = (payload: unknown) => Result<Session, IdentityError>

export const parseSession: SessionParserFct = payload => {
  return parseAccessToken(payload)
    .flatMap(accessToken => {
      const parsed = zSession.safeParse(payload)
      if (!parsed.success) return ko<Session, IdentityError>(INVALID_TOKEN)
      const { refreshToken, refreshExpiresAt } = parsed.data
      return ok<Session, IdentityError>({
        ...accessToken,
        refreshToken,
        refreshExpiresAt: Date.parse(refreshExpiresAt),
      })
    })
}

type AccessTokenParserFct = (payload: unknown) => Result<AccessToken, IdentityError>

export const parseAccessToken: AccessTokenParserFct = payload => {
  const parsed = zAccessToken.safeParse(payload)
  if (!parsed.success) return ko<AccessToken, IdentityError>(INVALID_TOKEN)
  const { accessToken, accessExpiresAt } = parsed.data
  const claims = readClaims(accessToken)
  if (claims === null) return ko<AccessToken, IdentityError>(INVALID_TOKEN)
  return ok<AccessToken, IdentityError>({
    accessExpiresAt: Date.parse(accessExpiresAt),
    accessToken,
    account: { id: claims.sub, username: claims.username },
    permissions: claims.permissions,
  })
}