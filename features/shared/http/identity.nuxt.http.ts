import { makeIdentityRequest } from "./identity.http"

const identityUrl = () => (useRuntimeConfig().public.identity_url as string).replace(/\/+$/, "")

export const identity = {
  post: makeIdentityRequest(identityUrl, "post"),
  del: makeIdentityRequest(identityUrl, "delete"),
}
