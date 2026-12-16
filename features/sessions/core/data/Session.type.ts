import type { ObjectId } from "../../../shared/data/ObjectId.type"

export type AccessToken = {
  accessToken: string
  accessExpiresAt: number
  account: { id: string, username: string }
  permissions: string[]
}

export type Session = AccessToken & {
  refreshToken: string
  refreshExpiresAt: number
}