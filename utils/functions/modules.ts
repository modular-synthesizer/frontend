import type { AudioModule, ModulePayload } from "~/types/modules/AudioModule";
import { repositories } from '~/lib/repositories';
import { find } from 'lodash';
import type { InstantiateModuleFct } from "~/features/synthesizers/shell/legacy/instantiate.adapter";

export function deleteModule(module: AudioModule) {
  module.deleted = true;
  repositories.modules.delete(module.id, useSession().token);
}

/**
 * Instanciates and appends a module from the API in a given synthesizer.
 * It will first "instanciate" it (create the polyphony voices, the nodes, mlinking them, etc.),
 * then add it to the modules of the synthesizer so that he can manage it.
 * 
 * @param modules the modules of the synthesizer receiving the newly instanciated one.
 * @param module the payload (informations) of the module to instanciate.
 * @param instantiate creates the module and its voices. If it fails, nothing is added to the modules.
 */
export async function appendModule(modules: Ref<AudioModule[]>, module: ModulePayload, instantiate: InstantiateModuleFct) {
  if (find(modules.value, { id: module.id })) return;
  if (modules.value === undefined) modules.value = []
  const instance = await instantiate(module);
  if (instance.ok) modules.value.push(instance.orNull());
}