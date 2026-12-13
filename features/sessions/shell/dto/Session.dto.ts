import { z } from "zod"
import { zSession } from "../../../shared/contracts/identity/generated/zod.gen"
import type { IdentityError } from "../../../shared/http/identity.http"
import { ko, ok, type Result } from "../../../shared/results/result"
import type { Session } from "../../core/data/Session.type"

const INVALID_SESSION: IdentityError = { status: 500, code: "unknown", errors: [] }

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
  const parsed = zSession.safeParse(payload)
  if (!parsed.success) return ko<Session, IdentityError>(INVALID_SESSION)
  const { accessToken, accessExpiresAt, refreshToken, refreshExpiresAt } = parsed.data
  const claims = readClaims(accessToken)
  if (claims === null) return ko<Session, IdentityError>(INVALID_SESSION)
  return ok<Session, IdentityError>({
    accessToken,
    accessExpiresAt: Date.parse(accessExpiresAt),
    refreshToken,
    refreshExpiresAt: Date.parse(refreshExpiresAt),
    account: { id: claims.sub, username: claims.username },
    permissions: claims.permissions,
  })
}