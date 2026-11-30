import { describe, expect, it } from "vitest"
import { recorder } from "../../../../shared/http/__tests__/utils/recorder"
import { ko, ok, type Result } from "../../../../shared/results/result"
import type { HttpError } from "../../../../shared/http/http"
import { makeListLinks } from "../listLinks.http"
import { toObjectId } from "../../../../shared/data/ObjectId.type"
import { deepFreeze } from "../../../../shared/__tests__/utils/deepFreeze"

async function withResponse(response: Result<unknown, HttpError>) {
  const { requester, calls } = recorder(response)
  const result = await makeListLinks(requester)(toObjectId("id.synth"))
  return { result, calls }
}

describe("listLinks", () => {
  it("sends only one request to the GET /proxy/links route, filtered by synthesizer", async () => {
    const { calls } = await withResponse(ok([]))
    expect(calls).toEqual([ { url: "/proxy/links", body: { synthesizer_id: "id.synth" } } ])
  })
  it("returns the links untouched when the body is an array", async () => {
    const link = deepFreeze({ id: "link.a", from: "port.a", to: "port.b", color: "red", foo: "bar" })
    const { result } = await withResponse(ok(deepFreeze([ link ])))
    expect(result.orNull()?.[0]).toBe(link)
    expect(result).toEqual(ok([ link ]))
  })
  it("fails with a 500 error when the body is not an array", async () => {
    const { result } = await withResponse(ok(deepFreeze({ id: "link.a" })))
    expect(result).toEqual(ko({ status: 500, key: "unknown", message: "unknown" }))
  })
  it("forwards an error response with status, key and message", async () => {
    const error = ko({ status: 403, key: "auth_token", message: "forbidden" })
    const { result } = await withResponse(error)
    expect(result).toEqual(error)
  })
})
