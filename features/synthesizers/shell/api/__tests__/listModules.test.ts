import { describe, expect, it } from "vitest"
import { recorder } from "../../../../shared/http/__tests__/utils/recorder"
import { ko, ok, type Result } from "../../../../shared/results/result"
import type { HttpError } from "../../../../shared/http/http"
import { makeListModules } from "../listModules.http"
import { toObjectId } from "../../../../shared/data/ObjectId.type"
import { deepFreeze } from "../../../../shared/__tests__/utils/deepFreeze"

async function withResponse(response: Result<unknown, HttpError>) {
  const { requester, calls } = recorder(response)
  const result = await makeListModules(requester)(toObjectId("id.synth"))
  return { result, calls }
}

describe("listModules", () => {
  it("sends only one request to the GET /proxy/modules route, filtered by synthesizer", async () => {
    const { calls } = await withResponse(ok([]))
    expect(calls).toEqual([ { url: "/proxy/modules", body: { synthesizer_id: "id.synth" } } ])
  })
  it("translates an OK response with a list of modules correctly", async () => {
    const module = {
      id: "module.a", type: "VCO", category: "sources", slot: 0, rack: 1, slots: 4, voices: 8,
      nodes: [], links: [], parameters: [], ports: [], controls: []
    }
    const { result } = await withResponse(ok(deepFreeze([ { ...module, synthesizer_id: "id.synth" } ])))
    expect(result).toEqual(ok([ module ]))
  })
  it("forwards an error response with status, key and message", async () => {
    const error = ko({ status: 403, key: "auth_token", message: "forbidden" })
    const { result } = await withResponse(error)
    expect(result).toEqual(error)
  })
})