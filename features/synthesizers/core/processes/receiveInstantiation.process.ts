import type { ObjectId } from "../../../shared/data/ObjectId.type"
import type { SynthesizersEffect } from "../data/Effect.type"
import type { AdditionOutcome, InstantiationFailure } from "../data/ModuleAddition.type"
import type { Result } from "../../../shared/results/result"
import { assertNever } from "../../../shared/facts"

export type ReceivedInstantiation = { outcome: AdditionOutcome, effects: SynthesizersEffect[] }

export type ReceiveInstantiationFct =
  (id: ObjectId, instance: Result<unknown, InstantiationFailure>) => ReceivedInstantiation

export const receiveInstantiation: ReceiveInstantiationFct = (id, instance) => {
  if (instance.ok) return { outcome: "added", effects: [] }

  const error = instance.error()
  switch(error) {
    case "module.failed":
      return { outcome: "failed", effects: [ { type: "synthesizers.module.delete", id } ] }
    case "session.disposed":
      return { outcome: "cancelled", effects: [] }
    default:
      return assertNever(error)
  }
}