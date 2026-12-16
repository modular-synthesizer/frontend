import { afterEach, describe, expect, it, vi } from "vitest"
import { makeIdentityRequest } from "../identity.http"
import axios, { AxiosError, type AxiosRequestHeaders, type AxiosResponse } from "axios"
import { ko, ok } from "../../results/result"

describe("makeIdentityRequest", () => {
  const url = "https://identity.app/login"
  const requester = makeIdentityRequest(() => "https://identity.app", "post")
  const headers = null as unknown as AxiosRequestHeaders

  afterEach(() => { vi.restoreAllMocks() })

  it("sends the given body to the correct URL and verb", async () => {
    const data = { foo: "bar" }
    const spy = vi.spyOn(axios, "request").mockResolvedValue({ data: []} as AxiosResponse)
    await requester("/login", data)
    expect(spy).toHaveBeenCalledOnce()
    expect(spy).toHaveBeenCalledWith({ method: "post", url, data, headers: {} })
  })
  it("puts the authorization token in the headers if provided", async () => {
    const deleter = makeIdentityRequest(() => "https://identity.app", "delete")
    const spy = vi.spyOn(axios, "request").mockResolvedValue({ data: []} as AxiosResponse)
    await deleter("/login", {}, "auth-token")
    expect(spy).toHaveBeenCalledOnce()
    expect(spy).toHaveBeenCalledWith({ method: "delete", url, data: {}, headers: { Authorization: "Bearer auth-token" } })
  })
  it.each([
    [ "an empty string", "" ],
    [ "undefined", undefined ]
  ])("does not provide the header if the token is given as %s", async (_, value) => {
    const spy = vi.spyOn(axios, "request").mockResolvedValue({ data: []} as AxiosResponse)
    await requester("/login", {}, value)
    expect(spy).toHaveBeenCalledOnce()
    expect(spy).toHaveBeenCalledWith({ method: "post", url, data: {}, headers: {} })
  })
  it("returns ok if the underlying request is a success", async () => {
    const data = { foo: "bar" }
    vi.spyOn(axios, "request").mockResolvedValue({ data: { bar: "baz" } } as AxiosResponse)
    const response = await requester("/login", data)
    expect(response).toEqual(ok({ bar: "baz" }))
  })
  it("returns the parsed problem if any happens", async () => {
    const errors = [{ path: "email", message: "must be an email" }]
    const problem = { type: "about:blank", title: "Invalid request", status: 400, code: "request/invalid", errors }
    const response = { data: problem, status: 400, statusText: "Bad Request", headers, config: { headers } } as AxiosResponse
    vi.spyOn(axios, "request").mockRejectedValue(new AxiosError("", "400", { headers }, {}, response))
    expect(await requester("/login", {})).toEqual(ko({ status: 400, code: "request/invalid", errors }))
  })
  it("returns an empty array of errors if the request fails without errors", async () => {
    const problem = { type: "about:blank", title: "Invalid request", status: 400, code: "request/invalid" }
    const response = { data: problem, status: 400, statusText: "Bad Request", headers, config: { headers } } as AxiosResponse
    vi.spyOn(axios, "request").mockRejectedValue(new AxiosError("", "400", { headers }, {}, response))
    expect(await requester("/login", {})).toEqual(ko({ status: 400, code: "request/invalid", errors: [] }))
  })
  it("returns the default error if the request fails with an unknown reason", async () => {
    const response = { data: {}, status: 400, statusText: "Bad Request", headers, config: { headers } } as AxiosResponse
    vi.spyOn(axios, "request").mockRejectedValue(new AxiosError("", "400", { headers }, {}, response))
    expect(await requester("/login", {})).toEqual(ko({ status: 400, code: "unknown", errors: [] }))
  })
  it("returns the default error when the request fails with a network error", async () => {
    vi.spyOn(axios, "request").mockRejectedValue(new AxiosError("", "ERR_NETWORK", { headers }, {}))
    expect(await requester("/login", {})).toEqual(ko({ status: 500, code: "unknown", errors: [] }))
  })
})