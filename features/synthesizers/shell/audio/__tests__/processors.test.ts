import { describe, expect, it, vi } from "vitest"
import { loadProcessors } from "../processors.audio"

const URL = "https://processors.test"

const LOADING_ERROR = { status: 500, key: "unknown", message: "unknown" }

const setup = () => {
  const addModule = vi.fn(async () => { })
  return { addModule, context: { audioWorklet: { addModule } } as unknown as BaseAudioContext }
}

describe("loadProcessors", () => {
  it("loads the processors file once", async () => {
    const { addModule, context } = setup()
    const result = await loadProcessors(context, URL)
    expect(result.ok).toBe(true)
    expect(addModule.mock.calls).toEqual([ [ "https://processors.test/processors.js" ] ])
  })

  it("fails without rejecting when the file cannot be loaded", async () => {
    const { addModule, context } = setup()
    addModule.mockRejectedValue(new Error("failure"))
    const result = await loadProcessors(context, URL)
    expect(result.error()).toEqual(LOADING_ERROR)
  })

  // Browsers only expose the worklets in secure contexts (HTTPS or localhost).
  it("fails without rejecting when the worklets are not available", async () => {
    const result = await loadProcessors({} as BaseAudioContext, URL)
    expect(result.error()).toEqual(LOADING_ERROR)
  })
})