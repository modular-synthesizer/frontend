export type IsLegacySessionFct = (token: string, refreshToken: string) => boolean

export const isLegacySession: IsLegacySessionFct = (token, refreshToken) => {
  return token !== "" && refreshToken === ""
}