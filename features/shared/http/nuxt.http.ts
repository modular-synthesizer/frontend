import { useTab } from "../../../composables/usetab"
import { createDelete, createGet, createPost, createPut, type Tokens } from "./axios.http"
import { withAuthenticationGuard, type HttpRequest } from "./http"
import { makeIdentityRequest } from "./identity.http"

const getTokens: () => Tokens = () => ({ auth_token: useSession().token, tab_id: useTab().id })

const resetSession = () => useSession().reset()

type RouteCreator = (tokens: () => Tokens) => HttpRequest

const createRoute = (creator: RouteCreator) =>
  withAuthenticationGuard(creator(getTokens), resetSession)

export const put = createRoute(createPut)

export const post = createRoute(createPost)

export const del = createRoute(createDelete)

export const get = createRoute(createGet)

const identityUrl = () => useRuntimeConfig().public.identity_url as string

export const identity = {
  post: makeIdentityRequest(identityUrl, "post"),
  del: makeIdentityRequest(identityUrl, "delete"),
}