import { freshToken } from "../features/sessions/shell/legacy/freshToken.adapter"

export function useAccessToken() {
  return {
    async fresh(): Promise<string> {
      return freshToken.fresh()
    },
    async renew(): Promise<boolean> {
      return freshToken.renew()
    }
  }
}