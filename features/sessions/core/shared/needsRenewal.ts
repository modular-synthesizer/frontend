import { RENEWAL_MARGIN } from "../data/Constants"

export type NeedsRenewalFct = (expiresAt: number, now: number) => boolean

export const needsRenewal: NeedsRenewalFct = (expiresAt, now) => {
  return expiresAt <= now + RENEWAL_MARGIN
}
