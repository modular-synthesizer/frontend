import { describe, expect, it } from "vitest"
import { toGeneratorName } from "../GeneratorName.type"
import { ok, ko } from "../../results/result"

describe("toGeneratorName", () => {
  it("returns the name of the generator if it exists", () => {
    expect(toGeneratorName("createMitigator")).toEqual(ok("createMitigator"))
  })
  it.each([
    [ "a whitenoise generator", "whitenoise" ],
    [ "a constructor (field of an object)", "constructor" ],
    [ "an unknown generator", "unknown" ]
  ])("fails with %s", (_, field) => {
    expect(toGeneratorName(field)).toEqual(ko("generator.unknown"))
  })
})