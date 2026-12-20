import type { IdentityError, IdentityRequest } from "../../identity.http"
import type { Result } from "../../../results/result"

type Call = { path: string, body: Record<string, unknown>, bearer?: string }

export const identityRecorder = (response: Result<unknown, IdentityError>) => {
  const calls: Call[] = []
  const requester: IdentityRequest = async (path, body, bearer) => {
    calls.push({ path, body, bearer })
    return response
  }
  return { requester, calls }
}