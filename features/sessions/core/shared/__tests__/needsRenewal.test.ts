import { describe, expect, it } from "vitest";
import { needsRenewal } from "../needsRenewal";

describe("needsRenewal", () => {
  it("does not need renewal if the expiration time is far after the current time", () => {
    expect(needsRenewal(100000, 10000)).toBe(false)
  })
  it("needs renewal if the expiration time is between current time and the margin", () => {
    expect(needsRenewal(100000, 85000)).toBe(true)
  })
  it("needs renewal if the expiration time is before the current time", () => {
    expect(needsRenewal(100000, 115000)).toBe(true)
  })
  it("needs renewal if the expiration time is exactly current + margin", () => {
    expect(needsRenewal(100000, 70000)).toBe(true)
  })
})
