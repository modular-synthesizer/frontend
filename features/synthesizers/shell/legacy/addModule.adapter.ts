import { toObjectId, type ObjectId } from "../../../shared/data/ObjectId.type"
import type { CatalogEntry } from "../../core/data/Catalog.type"
import type { InstantiateModuleFct } from "./instantiate.adapter"
import type { AdditionOutcome } from "../../core/data/ModuleAddition.type"
import { makeCreateModule, type CreateModuleFct } from "../api/createModule.http"
import type { SynthesizersEffect } from "../../core/data/Effect.type"
import type { RunEffectFct } from "../../../shared/facts"
import { post } from "../../../shared/http/nuxt.http"
import { runEffect } from "../effect"
import type { AudioModule } from "~/types/modules/AudioModule"
import { receiveInstantiation } from "../../core/processes/receiveInstantiation.process"

export type AddModuleFct = (
  synthesizerId: ObjectId,
  entry: CatalogEntry,
  modules: { value: AudioModule[] },
  instantiate: InstantiateModuleFct,
) => Promise<AdditionOutcome>

export type AddModuleFactory = (create: CreateModuleFct, run: RunEffectFct<SynthesizersEffect>) => AddModuleFct

export const makeAddModule: AddModuleFactory = (create, run) => async (synthesizerId, entry, modules, instantiate) => {
  const response = await create({ blueprintId: entry.id, synthesizerId })
  if (!response.ok) return "failed"
  const created = response.orNull()
  const instance = await instantiate(created)
  if (instance.ok) modules.value.push(instance.orNull())
  const { outcome, effects } = receiveInstantiation(toObjectId(created.id), instance)
  await Promise.all(effects.map(run))
  return outcome
}

export const addModule = makeAddModule(makeCreateModule(post), runEffect)