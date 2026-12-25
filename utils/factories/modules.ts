import type { AudioModule, Parameters } from "~/types/modules/AudioModule";
import { initParameters } from "../functions/parameters";
import type { ToolPort } from "~/types/blueprints/Port";
import type { Blueprint } from "~/types/blueprints/Blueprint";
import type { Port } from "~/types/modules/Port";
import type { Parameter } from "~/types/modules/Parameter";
import type { ToolParameter } from "~/types/blueprints/Parameter";
import { RACK_HEIGHT, SLOT_SIZE } from "../../features/synthesizers/core/shared/Constants"

function instanciatePorts(module: AudioModule, ports: Array<ToolPort>): Array<Port> {
  return ports.map((tp: ToolPort) => ({ ...tp, mod: module }))
}

function instanciateParameters(module: AudioModule, parameters: Array<ToolParameter>): Parameters {
  return initParameters(module, parameters.map((tp: ToolParameter): Parameter => ({ ...tp, mod: module, value: tp.default, t: Date.now() })));
}

export function createEmptyModule(blueprint: Blueprint): AudioModule {
  const module: AudioModule = {
    id: '', type: '', category: '', slot: 0, rack: 0, slots: 2, channels: [], ports: [], parameters: {}, controls: [], height: RACK_HEIGHT, width: 2 * SLOT_SIZE, x: 0, y: 0, deleted: false,
  }
  module.ports = instanciatePorts(module, blueprint.ports);
  module.parameters = instanciateParameters(module, blueprint.parameters);
  return module;
}