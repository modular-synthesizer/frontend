import { describe, expect, it } from "vitest"
import { receiveInstantiation } from "../receiveInstantiation.process"
import { toObjectId } from "../../../../shared/data/ObjectId.type"
import { ko, ok } from "../../../../shared/results/result"

const id = toObjectId("test.id")

describe("receiveInstantiation", () => {
  it("triggers no effects if the instantiation was successful", () => {
    expect(receiveInstantiation(id, ok(null))).toEqual({ outcome: "added", effects: [] })
  })
  it("deletes the module if the instantiation failed", () => {
    const results = receiveInstantiation(id, ko("module.failed"))
    const effect = { type: "synthesizers.module.delete", id }
    expect(results).toEqual({ outcome: "failed", effects: [ effect ] })
  })
  it("triggers no effect if the instantiation was cancelled", () => {
    const results = receiveInstantiation(id, ko("session.disposed"))
    expect(results).toEqual({ outcome: "cancelled", effects: [] })
  })
})