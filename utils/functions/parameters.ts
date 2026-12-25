import { clamp } from "lodash";
import type { Channel } from "~/types/modules/Channel";
import type { Parameter } from "~/types/modules/Parameter";
import type { Parameters, AudioModule } from "~/types/modules/AudioModule";
import { extractAudioParam } from "../../features/synthesizers/shell/audio/param.audio"

/**
 * Sets a new value in a parameter, and its corresponding Web Audio API AudioParam object.
 * The value will be clamped with the minimum and maximum bounds, but NOT rounded with step or precision.
 * 
 * @param param The parameter object in which the value should be set.
 * @param value The new value to attribute to this parameter.
 */
export function setValue(param: Parameter, value: number): void {
  param.value = clamp(value, param.minimum, param.maximum);
  param.targets.forEach((target: string) => {
    param.mod.channels.forEach((channel: Channel) => {
      const node = channel.nodes[target]
      if (node) {
        const audioParam: AudioParam|undefined = extractAudioParam(node, param.field);
        if (audioParam === undefined) return;
        audioParam.setValueAtTime(param.value, useAudio().context.currentTime);
      }
    })
  })
}

export function initParameters(module: AudioModule, parameters: Array<Parameter>): Parameters {
  parameters.forEach((p: Parameter) => {
    p.mod = module;
    setValue(p, p.value);
  })
  return Object.fromEntries(parameters.map((p: Parameter) => {
    const t: number = parseInt(`${p.t}`);
    return [p.name, { ...p, t }]
  }))
}