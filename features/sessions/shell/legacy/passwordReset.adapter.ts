import type { RunEffectFct } from "../../../shared/facts"
import type { SessionsEffect } from "../../core/data/Effect.type"
import type { PasswordReset } from "../../core/data/PasswordReset.type"
import type { ResetError } from "../../core/data/ResetError.type"
import { receiveReset } from "../../core/processes/receiveReset.process"
import { validateReset } from "../../core/processes/validateReset.process"
import { completeReset, type CompleteResetFct } from "../api/completeReset.http"
import { runEffect } from "../effect"

export type ResetPasswordFct = (reset: PasswordReset) => Promise<ResetError[]>

type ResetPasswordFactory = (completeReset: CompleteResetFct, run: RunEffectFct<SessionsEffect>) => ResetPasswordFct

export const makeResetPassword: ResetPasswordFactory = (completeReset, run) =>
  async reset => {
    const valid = validateReset(reset)
    if (!valid.ok) return valid.error()
    const { errors, effects } = receiveReset(await completeReset(valid.orNull()))
    for (const effect of effects) await run(effect)
    return errors
  }

export const resetPassword = makeResetPassword(completeReset, runEffect)