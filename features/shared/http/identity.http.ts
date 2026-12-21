import axios from "axios"
import { ko, ok, type Result } from "../results/result"
import type { HttpMethod } from "./http"
import { zProblem } from "../contracts/identity/generated/zod.gen"

export type IdentityError = { status: number, code: string, errors: { path: string, message: string }[] }

type Body = Record<string, unknown>

export type IdentityRequest = (path: string, body: Body, bearer?: string) => Promise<Result<unknown, IdentityError>>

export type IdentityRequesterFactory = (baseUrl: () => string, method: HttpMethod) => IdentityRequest

export const toIdentityError = (e: unknown): IdentityError => {
  if (!axios.isAxiosError(e) || !e.response) return { status: 500, code: "unknown", errors: [] }
  const { status, data } = e.response
  const problem = zProblem.safeParse(data)
  if (!problem.success) return { status, code: "unknown", errors: [] }
  return { status, code: problem.data.code, errors: problem.data.errors ?? [] }
}

const authorization = (bearer?: string) => bearer ? { Authorization: `Bearer ${bearer}` } : {}

export const makeIdentityRequest: IdentityRequesterFactory = (baseUrl, method) => (path, body, bearer) =>
  axios.request({ method, url: `${baseUrl()}${path}`, data: body, headers: authorization(bearer) })
    .then(
      r => ok<unknown, IdentityError>(r.data),
      e => ko<unknown, IdentityError>(toIdentityError(e))
    )