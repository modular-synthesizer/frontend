import { zConfirmation } from "../../../shared/contracts/identity/generated/zod.gen"
import type { IdentityError } from "../../../shared/http/identity.http"
import { ko, ok, type Result } from "../../../shared/results/result"
import type { Confirmation } from "../../core/data/Registration.type"

const INVALID_CONFIRMATION: IdentityError = { status: 500, code: "unknown", errors: [] }

export type ParseConfirmationFct = (payload: unknown) => Result<Confirmation, IdentityError>

export const parseConfirmation: ParseConfirmationFct = payload => {
  const parsed = zConfirmation.safeParse(payload)
  if (!parsed.success) return ko<Confirmation, IdentityError>(INVALID_CONFIRMATION)
  const { completionToken, expiresAt } = parsed.data
  return ok<Confirmation, IdentityError>({ completionToken, expiresAt: Date.parse(expiresAt) })
}