import type { Result } from "../results/result"

export type HttpError = { status: number, key?: string, message?: string }

export type HttpRequest = (url: string, payload: Record<string, unknown>) => Promise<Result<unknown, HttpError>>

export type HttpMethod = "put" | "post" | "delete" | "get"

type RenewalPorts = { renew: () => Promise<boolean>, reset: () => void | Promise<void> }

export type SessionRenewal = (request: HttpRequest, ports: RenewalPorts) => HttpRequest

const isAuthorizationError: (response: Result<unknown, HttpError>) => boolean = response =>
  response.error()?.key === "authorization" && response.error()?.status === 401

export const withSessionRenewal: SessionRenewal = (request, ports) =>
  async (url, body) => {
    const response = await request(url, body)
    if (response.ok) return response
    if (isAuthorizationError(response)) {
      if (await ports.renew()) {
        const replayed = await request(url, body)
        if (isAuthorizationError(replayed)) ports.reset()
        return replayed
      }
      ports.reset()
    }
    else if (response.error()?.key === "auth_token") {
      ports.reset()
    }
    return response
  }
