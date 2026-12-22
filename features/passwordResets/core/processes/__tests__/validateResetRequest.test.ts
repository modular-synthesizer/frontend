import { describe, expect, it } from "vitest"
import { validateResetRequest } from "../validateResetRequest.process"
import { ko, ok } from "../../../../shared/results/result"

describe("validateResetRequest", () => {
  it("validates and trims a valid email", () => {
    expect(validateResetRequest("   test@email.com ")).toEqual(ok("test@email.com"))
  })
  it("forwards the validation error from checkEmail if it fails", () => {
    expect(validateResetRequest("")).toEqual(ko([ { field: "email", reason: "required" } ]))
  })
})