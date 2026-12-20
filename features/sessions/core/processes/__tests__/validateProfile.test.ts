import { describe, expect, it } from "vitest"
import { validateProfile } from "../validateProfile.process"
import { ko, ok } from "../../../../shared/results/result"

const password = "longenoughpassword"
const password_confirmation = password

describe("validateProfile", () => {
  it("validates the profile if everything is given within boundaries", () => {
    const payload = { username: "username", password, password_confirmation }
    expect(validateProfile(payload)).toEqual(ok(payload))
  })
  it.each([
    [ "3", "abc" ],
    [ "32", "r".repeat(32) ],
  ])("validates a username with %s characters", (_, username) => {
    const payload = { username, password, password_confirmation }
    expect(validateProfile(payload)).toEqual(ok(payload))
  })
  it.each([
    [ "15", "123456789123456" ],
    [ "128", "r".repeat(128) ],
  ])("validates a password with %s characters", (_, pwd) => {
    const payload = { username: "testusername", password: pwd, password_confirmation: pwd }
    expect(validateProfile(payload)).toEqual(ok(payload))
  })
  it("fails with an empty username", () => {
    const payload = { username: "", password, password_confirmation }
    expect(validateProfile(payload)).toEqual(ko([ { field: "username", reason: "required" } ]))
  })
  it.each([
    [ "is too short", "ab" ],
    [ "is too long", "r".repeat(33) ],
    [ "contains a space character in the middle", "test username" ],
    [ "contains a space character at the end", "testusername " ],
    [ "contains a space character at the beginning", " testusername" ],
  ])("fails with a username that %s", (_, username) => {
    const payload = { username, password, password_confirmation }
    expect(validateProfile(payload)).toEqual(ko([ { field: "username", reason: "format" } ]))
  })
  it("fails with an empty password", () => {
    const payload = { username: "testuser", password: "", password_confirmation }
    expect(validateProfile(payload)).toEqual(ko([ { field: "password", reason: "required" } ]))
  })
  it("fails with a too short password", () => {
    const payload = { username: "testuser", password: "12345678912345", password_confirmation: "12345678912345" }
    expect(validateProfile(payload)).toEqual(ko([ { field: "password", reason: "length" } ]))
  })
  it("fails with a too long password", () => {
    const password = "p".repeat(129)
    const payload = { username: "testuser", password, password_confirmation: password }
    expect(validateProfile(payload)).toEqual(ko([ { field: "password", reason: "length" } ]))
  })
  it("fails if the confirmation is empty", () => {
    const payload = { username: "testuser", password, password_confirmation: "" }
    expect(validateProfile(payload)).toEqual(ko([ { field: "password_confirmation", reason: "required" } ]))
  })
  it("fails if the confirmation does not match the password", () => {
    const payload = { username: "testuser", password, password_confirmation: "otherlongenoughpass" }
    expect(validateProfile(payload)).toEqual(ko([ { field: "password_confirmation", reason: "confirmation" } ]))
  })
})
