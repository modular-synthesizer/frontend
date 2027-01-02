import { describe, expect, it } from "vitest"
import { canEdit } from "../membership"

describe("canEdit", () => {
  it("returns TRUE for the creator of the synthesizer", () => {
    const memberships = [ { username: "testuser", type: "creator" } ]
    expect(canEdit(memberships, "testuser")).toBe(true)
  })
  it("returns TRUE for a membership with write privileges", () => {
    const memberships = [ { username: "testuser", type: "write" } ]
    expect(canEdit(memberships, "testuser")).toBe(true)
  })
  it("returns FALSE for a readonly membership", () => {
    const memberships = [ { username: "testuser", type: "read" } ]
    expect(canEdit(memberships, "testuser")).toBe(false)
  })
  it("returns FALSE for a user not in the list", () => {
    const memberships = [ { username: "testuser", type: "creator" } ]
    expect(canEdit(memberships, "otheruser")).toBe(false)
  })
  it("return FALSE for an unknown type", () => {
    const memberships = [ { username: "testuser", type: "unknown" } ]
    expect(canEdit(memberships, "testuser")).toBe(false)
  })
})