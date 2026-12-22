import type { NextPasswordResetStep } from "../../core/data/PasswordResetStep.type"
import { receiveResetRequest } from "../../core/processes/receiveResetRequest.process"
import { validateResetRequest } from "../../core/processes/validateResetRequest.process"
import { requestReset, type RequestResetFct } from "../api/requestReset.http"

export type RequestCodeFct = (email: string) => Promise<NextPasswordResetStep>

export type RequestCodeFactory = (requestReset: RequestResetFct) => RequestCodeFct

export const makeRequestCode: RequestCodeFactory = requestReset => async rawEmail => {
  const valid = validateResetRequest(rawEmail)
  if (!valid.ok) return { step: { step: "email" }, errors: valid.error() }
  const email = valid.orNull()
  return receiveResetRequest(email, await requestReset(email))
}

export const requestCode = makeRequestCode(requestReset)