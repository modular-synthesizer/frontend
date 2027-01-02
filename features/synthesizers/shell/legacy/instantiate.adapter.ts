import type { AudioModule } from "~/types/Index"
import { ko, ok, type Result } from "../../../shared/results/result"
import { planVoice } from "../../core/processes/planVoice.process"
import { moduleBox } from "../../core/shared/layout"
import { clampValue } from "../../core/shared/parameter"
import type { VoiceAudio, VoiceNodes, Warn } from "../audio/voice.audio"
import type { ApiModule } from "../dto/ApiModule.dto"
import type { InstantiationFailure } from "../../core/data/ModuleAddition.type"

export type InstantiateModuleFct = (module: ApiModule) => Promise<Result<AudioModule, InstantiationFailure>>

export type ReleaseModuleFct = (module: AudioModule) => void

export type InstantiateFactory = (voices: VoiceAudio, warn: Warn) => InstantiateModuleFct

export type ReleaseFactory = (voices: VoiceAudio) => ReleaseModuleFct

const withClampedValues = (details: ApiModule): ApiModule => ({
  ...details,
  parameters: details.parameters.map(parameter => ({ ...parameter, value: clampValue(parameter, parameter.value) })),
})

const toAudioModule = (details: ApiModule, voices: readonly VoiceNodes[]): AudioModule => {
  const module: AudioModule = {
    ...details,
    ...moduleBox(details, details.slots),
    channels: voices.map((nodes, index) => ({ index, used: false, nodes, links: details.links })),
    parameters: {},
    ports: [],
    controls: [],
    deleted: false,
  }
  // These reference the module itself, so they can only be filled once it exists.
  module.parameters = Object.fromEntries(details.parameters.map(parameter => [ parameter.name, { ...parameter, mod: module } ]))
  module.ports = details.ports.map(port => ({ ...port, mod: module }))
  module.controls = details.controls.map(control => ({ ...control, module }))
  return module
}

export const makeInstantiate: InstantiateFactory = (voices, warn) => async received => {
  const details = withClampedValues(received)
  const planned = planVoice(details)
  if (!planned.ok) {
    warn(`Module ${details.id} ignored: unknown generators ${planned.error().unknown.join(", ")}`)
    return ko("module.failed")
  }

  const { plan, ignoredLinks } = planned.orNull()
  ignoredLinks.forEach(link => warn(`Module ${details.id}: link ${link} ignored, one of its nodes is missing`))

  const results = await Promise.all(Array.from({ length: details.voices }, () => voices.create(plan)))
  const created = results.flatMap(result => result.ok ? [ result.orNull() ] : [])
  if (created.length < results.length) {
    created.forEach(nodes => voices.destroy(nodes))
    warn(`Module ${details.id} ignored: ${results.length - created.length} of its ${results.length} voices failed`)
    return ko("module.failed")
  }

  return ok(toAudioModule(details, created))
}

export const makeRelease: ReleaseFactory = voices => module =>
  module.channels.forEach(({ nodes }) => voices.destroy(nodes))