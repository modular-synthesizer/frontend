import type { RunEffectFct } from "../../../shared/facts"
import type { Profile } from "../../core/data/Profile.type"
import type { CompletionError } from "../../core/data/CompletionError.type"
import type { SessionsEffect } from "../../core/data/Effect.type"
import { validateProfile } from "../../core/processes/validateProfile.process"
import { receiveCompletion } from "../../core/processes/receiveCompletion.process"
import { completeRegistration, type CompleteRegistrationFct } from "../api/completeRegistration.http"
import { runEffect } from "../effect"

export type CompleteAdapterFct = (completionToken: string, profile: Profile) => Promise<CompletionError[]>

type CompleteAdapterFactory = (complete: CompleteRegistrationFct, run: RunEffectFct<SessionsEffect>) => CompleteAdapterFct

export const makeComplete: CompleteAdapterFactory = (complete, run) =>
  async (completionToken, profile) => {
    const valid = validateProfile(profile)
    if (!valid.ok) return valid.error()
    const { errors, effects } = receiveCompletion(await complete(completionToken, valid.orNull()))
    for (const effect of effects) await run(effect)
    return errors
  }

export const complete = makeComplete(completeRegistration, runEffect)