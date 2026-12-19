import { describe, expect, it } from "vitest"
import { withSessionRenewal, type HttpError, type HttpRequest } from "../http"
import { ko, ok, type Result } from "../../results/result"

type Response = Result<unknown, HttpError>

const unauthorized = (): Response => ko({ status: 401, key: "authorization", message: "expired" })

const scenario = (responses: Response[], renewed = true) => {
  const calls: { url: string, body: unknown }[] = []
  const counts = { renew: 0, reset: 0 }
  const request: HttpRequest = async (url, body) => {
    calls.push({ url, body })
    return responses[calls.length - 1]!
  }
  const ports = {
    renew: async () => { counts.renew++; return renewed },
    reset: () => { counts.reset++ },
  }
  return { send: withSessionRenewal(request, ports), calls, counts }
}

describe("withSessionRenewal", () => {
  it("forwards a success without renewing nor resetting", async () => {
    const response = ok("anything")
    const { send, calls, counts } = scenario([response])

    const result = await send("/url", {})

    expect(result).toBe(response)
    expect(calls).toHaveLength(1)
    expect(counts).toEqual({ renew: 0, reset: 0 })
  })
  it("forwards an error unrelated to authentication without renewing nor resetting", async () => {
    const response: Response = ko({ status: 500, key: "anything", message: "else" })
    const { send, calls, counts } = scenario([response])

    const result = await send("/url", {})

    expect(result).toBe(response)
    expect(calls).toHaveLength(1)
    expect(counts).toEqual({ renew: 0, reset: 0 })
  })
  it("resets the session without renewing on an auth_token error", async () => {
    const response: Response = ko({ status: 403, key: "auth_token", message: "forbidden" })
    const { send, calls, counts } = scenario([response])

    const result = await send("/url", {})

    expect(result).toBe(response)
    expect(calls).toHaveLength(1)
    expect(counts).toEqual({ renew: 0, reset: 1 })
  })
  it("renews on a 401 authorization error and returns the replayed response", async () => {
    const replayed = ok("replayed")
    const { send, calls, counts } = scenario([unauthorized(), replayed])

    const result = await send("/url", {})

    expect(result).toBe(replayed)
    expect(calls).toHaveLength(2)
    expect(counts).toEqual({ renew: 1, reset: 0 })
  })
  it("replays the request with the same url and payload", async () => {
    const { send, calls } = scenario([unauthorized(), ok("replayed")])
    const body = { x: 1, nested: { y: 2 } }

    await send("/url", body)

    expect(calls).toEqual([{ url: "/url", body }, { url: "/url", body }])
  })
  it("resets without replaying and returns the original error when the renewal fails", async () => {
    const response = unauthorized()
    const { send, calls, counts } = scenario([response], false)

    const result = await send("/url", {})

    expect(result).toBe(response)
    expect(calls).toHaveLength(1)
    expect(counts).toEqual({ renew: 1, reset: 1 })
  })
  it("resets without a third call when the replayed request is still unauthorized", async () => {
    const replayed = unauthorized()
    const { send, calls, counts } = scenario([unauthorized(), replayed, ok("never")])

    const result = await send("/url", {})

    expect(result).toBe(replayed)
    expect(calls).toHaveLength(2)
    expect(counts).toEqual({ renew: 1, reset: 1 })
  })
  it("forwards a 403 authorization error without renewing nor resetting", async () => {
    const response: Response = ko({ status: 403, key: "authorization", message: "forbidden" })
    const { send, calls, counts } = scenario([response])

    const result = await send("/url", {})

    expect(result).toBe(response)
    expect(calls).toHaveLength(1)
    expect(counts).toEqual({ renew: 0, reset: 0 })
  })
})
