import type { AudioModule } from "~/types/modules/AudioModule";
import { repositories } from '~/lib/repositories';

export function deleteModule(module: AudioModule) {
  module.deleted = true;
  repositories.modules.delete(module.id);
}