import { describe, expect, it } from "vitest"
import { parseGenerators } from "../ApiGenerator.dto"
import { deepFreeze } from "../../../../shared/__tests__/utils/deepFreeze"
import { ko, ok } from "../../../../shared/results/result"

describe("parseGenerators", () => {
  const generator = { id: "id", name: "generator", code: "test code" }

  it("parses a list of valid generators, excluding the additional fields", () => {
    const payload = deepFreeze([ { ...generator, foo: "bar" } ])
    expect(parseGenerators(payload)).toEqual(ok([ generator ]))
  })
  it.each([
    [ "a code", "code" ], [ "an id", "id" ], [ "a name", "name" ]
  ])("does not include a generator without %s", (_, field) => {
    const invalid = deepFreeze([ { ...generator, [field]: undefined }, generator ])
    expect(parseGenerators(invalid)).toEqual(ok([ generator ]))
  })
  it("returns an error if the payload is not an array", () => {
    expect(parseGenerators(null)).toEqual(ko({ status: 500, key: "unknown", message: "unknown" }))
  })
})