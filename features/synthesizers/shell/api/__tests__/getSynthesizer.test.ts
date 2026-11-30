import { describe, expect, it } from "vitest"
import { recorder } from "../../../../shared/http/__tests__/utils/recorder"
import { ko, ok, type Result } from "../../../../shared/results/result"
import type { HttpError } from "../../../../shared/http/http"
import { makeGetSynthesizer } from "../getSynthesizer.http"
import { toObjectId } from "../../../../shared/data/ObjectId.type"
import { deepFreeze } from "../../../../shared/__tests__/utils/deepFreeze"

async function withResponse(response: Result<unknown, HttpError>) {
  const { requester, calls } = recorder(response)
  const result = await makeGetSynthesizer(requester)(toObjectId("id.synth"))
  return { result, calls }
}

describe("getSynthesizer", () => {
  it("sends only one request to the GET /proxy/synthesizers/:id route", async () => {
    const { calls } = await withResponse(ok({}))
    expect(calls).toEqual([ { url: "/proxy/synthesizers/id.synth", body: {} } ])
  })
  it("translates null into a failure", async () => {
    const { result } = await withResponse(ok(null))
    expect(result).toEqual(ko({ status: 500, key: "unknown", message: "unknown" }))
  })
  it("translates an OK response with a body correctly", async () => {
    const member = { id: "id.m", account_id: "id.acc", username: "username", type: "creator" }
    const synthesizer = { id: "id.a", name: "first", members: [ member ], x: 0, y: 10, scale: 1.0, voices: 16 }
    const { result } = await withResponse(ok(deepFreeze({ ...synthesizer, sample_rate: 44100 })))
    expect(result).toEqual(ok(synthesizer))
  })
  it("forwards an error response with status, key and message", async () => {
    const error = ko({ status: 400, key: "auth_token", message: "forbidden" })
    const { result } = await withResponse(error)
    expect(result).toEqual(error)
  })
})