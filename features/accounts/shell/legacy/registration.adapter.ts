import type { NextRegistrationStep } from "../../core/data/Registration.type"
import { validateCode, validateEmail } from "../../core/processes/validateRegistration.process"
import { receivePreRegistration } from "../../core/processes/receivePreRegistration.process"
import { receiveConfirmation } from "../../core/processes/receiveConfirmation.process"
import { preRegister, type PreRegisterFct } from "../api/preRegister.http"
import { confirmRegistration, type ConfirmRegistrationFct } from "../api/confirmRegistration.http"

export type RequestCodeFct = (email: string) => Promise<NextRegistrationStep>

type RequestCodeFactory = (preRegister: PreRegisterFct) => RequestCodeFct

export const makeRequestCode: RequestCodeFactory = preRegister => async rawEmail => {
  const valid = validateEmail(rawEmail)
  if (!valid.ok) return { step: { step: "email" }, errors: valid.error() }
  const email = valid.orNull()
  return receivePreRegistration(email, await preRegister(email))
}

export type ConfirmFct = (email: string, code: string) => Promise<NextRegistrationStep>

type ConfirmFactory = (confirmRegistration: ConfirmRegistrationFct) => ConfirmFct

export const makeConfirm: ConfirmFactory = confirmRegistration => async (email, rawCode) => {
  const valid = validateCode(rawCode)
  if (!valid.ok) return { step: { step: "code", email }, errors: valid.error() }
  return receiveConfirmation(email, await confirmRegistration(email, valid.orNull()))
}

export const requestCode = makeRequestCode(preRegister)
export const confirm = makeConfirm(confirmRegistration)