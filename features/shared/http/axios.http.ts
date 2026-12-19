import axios from "axios"
import type { HttpError, HttpMethod, HttpRequest } from "./http"
import { ko, ok } from "../results/result"

export type ToHttpErrorFct = (e: unknown) => HttpError

const UNKNOWN_ERROR = { status: 500, key: "unknown", message: "unknown" }

export const toHttpError: ToHttpErrorFct = e => {
  if (!axios.isAxiosError(e) || !e.response) return UNKNOWN_ERROR
  const { key, message } = e.response.data ?? { }
  return { status: e.response.status, key, message }
}

type CredentialsFactory = () => Promise<Credentials>

export const createPut = (credentials: CredentialsFactory): HttpRequest => createRequesterWithBody(credentials, "put")

export const createPost = (credentials: CredentialsFactory): HttpRequest => createRequesterWithBody(credentials, "post")

export const createDelete = (credentials: CredentialsFactory): HttpRequest => createRequesterWithParams(credentials, "delete")

export const createGet = (credentials: CredentialsFactory): HttpRequest => createRequesterWithParams(credentials, "get")

export type Credentials = { bearer: string, tab_id: string }

export type RequesterFactory = (credentials: CredentialsFactory, method: HttpMethod) => HttpRequest

export const buildHeaders: (bearer: string) => { Authorization?: string } = bearer => bearer ? { Authorization: `Bearer ${bearer}` } : {}

const createRequesterWithBody: RequesterFactory = (credentials, method) => async (url, body) => {
  const { bearer, tab_id } = await credentials()
  return axios.request({ method, url, data: { ...body, tab_id }, headers: buildHeaders(bearer) })
    .then(
      r => ok<unknown, HttpError>(r.data),
      e => ko<unknown, HttpError>(toHttpError(e))
    )
}

const createRequesterWithParams: RequesterFactory = (credentials, method) => async (url, params) => {
  const { bearer, tab_id } = await credentials()
  return axios.request({ method, url, params: { ...params, tab_id }, headers: buildHeaders(bearer) })
    .then(
      r => ok<unknown, HttpError>(r.data),
      e => ko<unknown, HttpError>(toHttpError(e))
    )
}
