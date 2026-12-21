import { describe, expect, it } from "vitest"
import { validateCode, validateEmail } from "../validateRegistration.process"
import { ko, ok } from "../../../../shared/results/result"

describe("validateEmail", () => {
  it("fails with an empty email address", () => {
    expect(validateEmail("")).toEqual(ko([ { field: "email", reason: "required" } ]))
  })
  it.each([
    [ "no at sign", "userexample.com" ],
    [ "no domain", "user@" ],
    [ "no local part", "@example.com" ],
    [ "no dot in the domain", "user@examplecom" ],
    [ "space in the local part", "jean dupont@test.com" ],
    [ "space at the end", "test@example.com other" ],
  ])("fails with an invalid email (%s)", (_, email) => {
    expect(validateEmail(email)).toEqual(ko([ { field: "email", reason: "format" } ]))
  })
  it("accepts complex emails", () => {
    const email = "first.last+tag@sub.domain.fr"
    expect(validateEmail(email)).toEqual(ok(email))
  })
  it("trims spaces in the email if there is any", () => {
    const email = "   test@email.com   "
    expect(validateEmail(email)).toEqual(ok("test@email.com"))
  })
})

describe("validateCode", () => {
  it("succeeds with a correct confirmation code", () => {
    expect(validateCode(" Ab-12 ")).toEqual(ok(" Ab-12 "))
  })
  it("fails with an empty confirmation code", () => {
    expect(validateCode("")).toEqual(ko([ { field: "code", reason: "required" } ]))
  })
})