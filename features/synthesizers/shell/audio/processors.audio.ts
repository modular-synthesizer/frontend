import type { HttpError } from "../../../shared/http/http"
import { ko, ok, type Result } from "../../../shared/results/result"

export type LoadProcessorsFct = (context: BaseAudioContext, url: string) => Promise<Result<void, HttpError>>

const LOADING_ERROR: HttpError = { status: 500, key: "unknown", message: "unknown" }

export const loadProcessors: LoadProcessorsFct = async (context, url) => {
  try {
    await context.audioWorklet.addModule(`${url}/processors.js`)
    return ok(undefined)
  } catch {
    return ko(LOADING_ERROR)
  }
}