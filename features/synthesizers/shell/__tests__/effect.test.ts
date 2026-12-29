import { describe, expect, it } from "vitest";
import { ko, ok } from "../../../shared/results/result";
import { recorder } from "../../../shared/http/__tests__/utils/recorder";
import { toObjectId } from "../../../shared/data/ObjectId.type";
import type { SynthesizersEffect } from "../../core/data/Effect.type";
import { makeRunEffect } from "../effect";

const id = toObjectId("test")

describe("makeRunEffect", () => {

  it("sends the effect's id and viewport to the synthesizer viewport route", async () => {
    const { requester: put, calls } = recorder(ok({}))
    const { requester: del } = recorder(ok({}))
    const viewport = { position: { x: 0, y: 1 }, scale: 2.0 }
    const synthesizerEffect: SynthesizersEffect = { type: "synthesizers.viewport.save", id, viewport }
    await expect(makeRunEffect({ put, del })(synthesizerEffect)).resolves.toBeUndefined()

    expect(calls).toEqual([
      { url: `/proxy/synthesizers/${id}`, body: { x: 0, y: 1, scale: 2.0 } }
    ])
  })
  it("sends the effect's id and scale to the synthesizer scale update route", async () => {
    const { requester: put, calls } = recorder(ok({}))
    const { requester: del } = recorder(ok({}))
    const synthesizerEffect: SynthesizersEffect = { type: "synthesizers.scale.save", id, scale: 2.0 }
    await expect(makeRunEffect({ put, del })(synthesizerEffect)).resolves.toBeUndefined()

    expect(calls).toEqual([
      { url: `/proxy/synthesizers/${id}`, body: { scale: 2.0 } }
    ])
  })
  it("sends the effect's id, moduleId, value and t to the parameter save route", async () => {
    const { requester: put, calls } = recorder(ok({}))
    const { requester: del } = recorder(ok({}))
    const moduleId = toObjectId("module_id")
    const synthesizerEffect: SynthesizersEffect = { type: "synthesizers.parameter.save", id, moduleId, value: 10, t: 1234 }
    await expect(makeRunEffect({ put, del })(synthesizerEffect)).resolves.toBeUndefined()

    expect(calls).toEqual([
      { url: `/proxy/parameters/${id}`, body: { module_id: moduleId, value: 10, t: 1234 } }
    ])
  })
  it("sends the effect's id and placement to the module update route", async () => {
    const { requester: put, calls } = recorder(ok({}))
    const { requester: del } = recorder(ok({}))
    const synthesizerEffect: SynthesizersEffect = { type: "synthesizers.module.save", id, placement: { rack: 0, slot: 10 } }
    await expect(makeRunEffect({ put, del })(synthesizerEffect)).resolves.toBeUndefined()

    expect(calls).toEqual([
      { url: `/proxy/modules/${id}`, body: { rack: 0, slot: 10 } }
    ])
  })
  it("sends only a DELETE request to the module route", async () => {
    const { requester: put, calls: putCalls } = recorder(ok({}))
    const { requester: del, calls: delCalls } = recorder(ok({}))
    const synthesizerEffect: SynthesizersEffect = { type: "synthesizers.module.delete", id }
    await expect(makeRunEffect({ put, del })(synthesizerEffect)).resolves.toBeUndefined()

    expect(delCalls).toEqual([ { url: `/proxy/modules/${id}`, body: {} } ])
    expect(putCalls).toEqual([])
  })
  it("sends only one request if it fails, without retries", async () => {
    const { requester: put, calls } = recorder(ko({ status: 500 }))
    const { requester: del } = recorder(ok({}))
    const viewport = { position: { x: 1, y: 2 }, scale: 3.0 }
    const synthesizerEffect: SynthesizersEffect = { type: "synthesizers.viewport.save", id, viewport }
    await expect(makeRunEffect({ put, del })(synthesizerEffect)).resolves.toBeUndefined()

    expect(calls).toEqual([
      { url: `/proxy/synthesizers/${id}`, body: { x: 1, y: 2, scale: 3.0 } }
    ])
  })
  it("forwards the error if the PUT query raises one", async () => {
    const viewport = { position: { x: 2, y: 3 }, scale: 4.0 }
    const synthesizerEffect: SynthesizersEffect = { type: "synthesizers.viewport.save", id, viewport }
    const put = async () => { throw new Error("test error") }
    const { requester: del } = recorder(ok({}))

    await expect(makeRunEffect({ put, del })(synthesizerEffect)).rejects.toThrow("test error")
  })
  it("does not handle an unknown effect type", async () => {
    const { requester: put, calls } = recorder(ok({}))
    const { requester: del } = recorder(ok({}))
    const effect = { type: "unknown.type" } as unknown as SynthesizersEffect

    await expect(makeRunEffect({ put, del })(effect)).rejects.toThrow(JSON.stringify("unknown.type"))
    expect(calls).toEqual([])
  })
})
