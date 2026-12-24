import { ko, ok, type Result } from "../../../shared/results/result"
import type { LinkPlan, ParameterPlan, VoicePlan } from "../../core/data/VoicePlan.type"
import type { GeneratorRegistry } from "../../../shared/audio/generators"
import { extractAudioParam } from "./param.audio"

export type VoiceNodes = Record<string, AudioNode>

export type VoiceFailure = "voice.failed"

export type Warn = (message: string) => void

type VoiceCreateFct = (plan: VoicePlan) => Promise<Result<VoiceNodes, VoiceFailure>>

type VoiceDestroyFct = (nodes: Readonly<VoiceNodes>) => void

export type VoiceAudio = {
  create: VoiceCreateFct
  destroy: VoiceDestroyFct
}

export type VoiceAudioFactory = (context: () => AudioContext, generators: GeneratorRegistry, warn: Warn) => VoiceAudio

const applyParameter = (nodes: VoiceNodes, { node, field, value }: ParameterPlan, time: number): void => {
  extractAudioParam(nodes[node]!, field)?.setValueAtTime(value, time)
}

const connect = (nodes: VoiceNodes, link: LinkPlan): void => {
  const from = nodes[link.from]!
  const to = nodes[link.to]!
  if (link.kind === "node") {
    from.connect(to, link.output, link.input)
    return
  }
  const param = extractAudioParam(to, link.field)
  if (!param) throw new Error(`unknown parameter "${link.field}"`)
  from.connect(param, link.output)
}

const stop = (source: AudioScheduledSourceNode): void => {
  try {
    source.stop()
  } catch { }
}

export const makeVoiceAudio: VoiceAudioFactory = (context, generators, warn) => {
  const create: VoiceCreateFct = async plan => {
    const audioContext = context()
    const nodes: VoiceNodes = {}
    try {
      for (const { name, generator } of plan.nodes) {
        const node = await generators[generator](audioContext)
        nodes[name] = node
        if (node instanceof AudioScheduledSourceNode) node.start()
      }
      for (const parameter of plan.parameters) {
        applyParameter(nodes, parameter, audioContext.currentTime)
      }
      for (const link of plan.links) {
        try {
          connect(nodes, link)
        } catch (error) {
          warn(`Link ${link.from} -> ${link.to} ignored: ${error}`)
        }
      }
      return ok(nodes)
    } catch {
      destroy(nodes)
      return ko("voice.failed")
    }
  }
  const destroy: VoiceDestroyFct = nodes => {
    for (const node of Object.values(nodes)) {
      if (node instanceof AudioScheduledSourceNode) stop(node)
      node.disconnect()
    }
  }
  return { create, destroy }
}