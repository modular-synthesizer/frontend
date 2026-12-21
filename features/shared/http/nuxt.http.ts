import { useAccessToken } from "../../../composables/useAccessToken"
import { useTab } from "../../../composables/usetab"
import { createDelete, createGet, createPost, createPut, type Credentials } from "./axios.http"
import { withSessionRenewal, type HttpRequest } from "./http"

const getCredentials = async () => ({ bearer: await useAccessToken().fresh(), tab_id: useTab().id })

type RouteCreator = (credentials: () => Promise<Credentials>) => HttpRequest

const createRoute = (creator: RouteCreator) =>
  withSessionRenewal(creator(getCredentials), {
    renew: () => useAccessToken().renew(),
    reset: () => useSession().reset()
  })

export const put = createRoute(createPut)

export const post = createRoute(createPost)

export const del = createRoute(createDelete)

export const get = createRoute(createGet)
