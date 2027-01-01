import { describe, expect, it } from "vitest"
import { toObjectId } from "../../../../shared/data/ObjectId.type"
import { deepFreeze } from "../../../../shared/__tests__/utils/deepFreeze"
import { recorder } from "../../../../shared/http/__tests__/utils/recorder"
import type { HttpError } from "../../../../shared/http/http"
import { ko, ok, type Result } from "../../../../shared/results/result"
import { makeCreateModule } from "../createModule.http"

const blueprintId = toObjectId("blueprint")

const synthesizerId = toObjectId("synthesizer")

const module = {
  id: "module.a", type: "VCO", category: "sources", slot: 12, rack: 0, slots: 4, voices: 8,
  nodes: [], links: [], parameters: [], ports: [], controls: []
}

async function withResponse(response: Result<unknown, HttpError>) {
  const { requester, calls } = recorder(response)
  const result = await makeCreateModule(requester)({ blueprintId, synthesizerId })
  return { result, calls }
}

describe("createModule", () => {
  describe("request", () => {
    it("sends a single request to /proxy/modules with only the blueprint and the synthesizer", async () => {
      const { calls } = await withResponse(ok(module))
      expect(calls).toEqual([
        { url: "/proxy/modules", body: { blueprint_id: "blueprint", synthesizer_id: "synthesizer" } }
      ])
    })
  })

  describe("on success", () => {
    it("returns the parsed module, at the place chosen by the API", async () => {
      const payload = deepFreeze({ ...module, synthesizer_id: "synthesizer" })
      const { result } = await withResponse(ok(payload))
      expect(result).toEqual(ok(module))
    })
  })

  describe("on an HTTP error", () => {
    it("returns the same error, untouched", async () => {
      const error: HttpError = { status: 404, key: "blueprint_id", message: "unknown" }
      const { result, calls } = await withResponse(ko(error))
      expect(result.ok).toBe(false)
      expect(result.error()).toEqual(error)
      expect(calls).toHaveLength(1)
    })
  })
})