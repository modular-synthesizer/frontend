import type { AudioModule, Parameters } from "~/types/modules/AudioModule";
import type { Channel } from "~/types/modules/Channel";
import type { InnerLink } from "~/types/blueprints/InnerLink";
import InnerNodesFactory from '~~/lib/factories/InnerNodes';
import InnerLinksFactory from '~~/lib/factories/InnerLinks';
import { initParameters } from "../functions/parameters";
import type { ToolPort } from "~/types/blueprints/Port";
import type { Blueprint } from "~/types/blueprints/Blueprint";
import type { Port } from "~/types/modules/Port";
import type { Parameter } from "~/types/modules/Parameter";
import type { ToolParameter } from "~/types/blueprints/Parameter";
import { RACK_HEIGHT, SLOT_SIZE } from "../../features/synthesizers/core/shared/Constants"
import type { ModControl } from "~/types/blueprints/Control";
import type { ApiGenerator } from "~/features/synthesizers/shell/dto/ApiGenerator.dto";
import type { ApiModule } from "~/features/synthesizers/shell/dto/ApiModule.dto";

export async function createModule(details: ApiModule, generators: readonly ApiGenerator[]): Promise<AudioModule> {
  const module: AudioModule = {
    ...details,
    controls: [],
    parameters: {},
    ports: [],
    channels: await createChannels(details, generators, details.voices),
    x: details.slot * SLOT_SIZE,
    y: details.rack * RACK_HEIGHT,
    width: details.slots * SLOT_SIZE,
    height: RACK_HEIGHT,
    deleted: false,
  }
  module.parameters = initParameters(module, details.parameters.map(p => ({ ...p, mod: module })));
  module.ports = instanciatePorts(module, details.ports);
  module.controls = details.controls.map((c): ModControl => ({ ...c, module }));

  usePorts().addModulePorts(module);
  return module;
}

function instanciatePorts(module: AudioModule, ports: Array<ToolPort>): Array<Port> {
  return ports.map((tp: ToolPort) => ({ ...tp, mod: module }))
}

/**
 * Creates all the polyphony channels used in the synthesizer. Every channel holds a full copy of the nodes and links
 * declared in the modules, themselves derived from the template of nodes and links created in the corresponding blueprint.
 * 
 * @param details The details about the modules. TODO : replace the interface with a type.
 * @param generators The list of generators to get the code to instanciate the inner nodes in each channel.
 * @param voices The number of channels to create, depending on the number of polyphony voices of the synthesizer.
 * 
 * @returns the list of channels created with the given schema of nodes and links.
 */
export function createChannels(details: ApiModule, generators: readonly ApiGenerator[], voices: number): Promise<Array<Channel>> {
  const arr: Array<number> = new Array(voices).fill(null).map((_, i) => i);
  return Promise.all(arr.map(async (_, index: number) => {
    const nodes: Record<string, AudioNode> = await InnerNodesFactory.create(details.nodes, generators);
    const links: Array<InnerLink> = InnerLinksFactory.link(nodes, details.links);
    return { index, used: false, nodes, links}
  }));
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