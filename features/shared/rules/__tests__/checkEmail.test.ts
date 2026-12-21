import { describe, expect, it } from "vitest";
import { checkEmail } from "../checkEmail";
import { ko, ok } from "../../results/result";

describe("checkEmail", () => {
  it("succeeds with a valid email", () => {
    expect(checkEmail("test@email.com")).toEqual(ok("test@email.com"))
  })
  it("trims additional spaces from the mail", () => {
    expect(checkEmail("   test@email.com ")).toEqual(ok("test@email.com"))
  })
  it.each([
    [ "an empty email", "" ],
    [ "an email made of spaces", "   " ]
  ])("fails with %s", (_, email) => {
    expect(checkEmail(email)).toEqual(ko({ field: "email", reason: "required"}))
  })
  it.each([
    [ "no at sign", "userexample.com" ],
    [ "no domain", "user@" ],
    [ "no local part", "@example.com" ],
    [ "no dot in the domain", "user@examplecom" ],
    [ "space in the local part", "jean dupont@test.com" ],
    [ "space at the end", "test@example.com other" ],
  ])("fails with an invalid email (%s)", (_, email) => {
    expect(checkEmail(email)).toEqual(ko({ field: "email", reason: "format" }))
  })
})