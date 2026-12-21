import type { Right } from "../permissions/Right"

export type LegacyToken = {
  accessExpiresAt: number,
  token: string,
  account: { username: string },
  rights: Right[]
}