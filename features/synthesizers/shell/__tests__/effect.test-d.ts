import { describe, expectTypeOf, it } from "vitest";
import { makeRunEffect } from "../effect";
import { del, put } from "../../../shared/http/nuxt.http";
import type { RunEffectFct } from "../../../shared/facts";
import type { SynthesizersEffect } from "../../core/data/Effect.type";
import { toObjectId } from "../../../shared/data/ObjectId.type";

describe("makeRunEffect", () => {
  const id = toObjectId("test")
  const viewport = { position: { x: 0, y: 0 }, scale: 1.0 }

  it("builds the correct function type", () => {
    expectTypeOf(makeRunEffect({ put, del })).toEqualTypeOf<RunEffectFct<SynthesizersEffect>>()
  })
  it("accepts the viewport save events", () => {
    expectTypeOf(makeRunEffect({ put, del })).toBeCallableWith({
      type: "synthesizers.viewport.save", id, viewport
    })
  })
  it("accepts the scale save events", () => {
    expectTypeOf(makeRunEffect({ put, del })).toBeCallableWith({
      type: "synthesizers.scale.save", id, scale: viewport.scale
    })
  })
  it("accepts the module save events", () => {
    expectTypeOf(makeRunEffect({ put, del })).toBeCallableWith({
      type: "synthesizers.module.save", id, placement: { rack: 0, slot: 10 }
    })
  })
  it("accepts the parameter save events", () => {
    expectTypeOf(makeRunEffect({ put, del })).toBeCallableWith({
      type: "synthesizers.parameter.save", id, moduleId: toObjectId("test"), value: 10, t: 1234
    })
  })
  it("accepts the module delete events", () => {
    expectTypeOf(makeRunEffect({ put, del })).toBeCallableWith({
      type: "synthesizers.module.delete", id
    })
  })
  it("refuses blueprints viewport save events, even if it's a viewport event", () => {
    expectTypeOf(makeRunEffect({ put, del })).toBeCallableWith({
      // @ts-expect-error blueprints.viewport.save
      type: "blueprints.viewport.save", id, viewport
    })
  })
})