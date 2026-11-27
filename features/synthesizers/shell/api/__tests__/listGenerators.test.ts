import { describe, expect, it } from "vitest"
import { recorder } from "../../../../shared/http/__tests__/utils/recorder"
import type { HttpError } from "../../../../shared/http/http"
import { ko, ok, type Result } from "../../../../shared/results/result"
import { deepFreeze } from "../../../../shared/__tests__/utils/deepFreeze"
import { makeListGenerators } from "../listGenerators.http"

async function withResponse(response: Result<unknown, HttpError>) {
  const { requester, calls } = recorder(response)
  const result = await makeListGenerators(requester)()
  return { result, calls }
}

describe("listGenerators", () => {
  describe("request", () => {
    it("sends a single request to /proxy/generators with empty parameters", async () => {
      const { calls } = await withResponse(ok([]))
      expect(calls).toEqual([ { url: "/proxy/generators", body: {} } ])
    })
  })

  describe("on success", () => {
    it("returns the parsed list of generators", async () => {
      const generator = { id: "id.test", code: "test code", name: "test.name" }
      const payload = deepFreeze([ { ...generator, foo: "bar" } ])
      const { result } = await withResponse(ok(payload))
      expect(result).toEqual(ok([ generator ]))
    })
  })

  describe("on an HTTP error", () => {
    it("returns the same error, untouched", async () => {
      const error: HttpError = { status: 403, key: "auth_token", message: "forbidden" }
      const { result } = await withResponse(ko(error))
      expect(result).toEqual(ko(error))
    })
  })
})