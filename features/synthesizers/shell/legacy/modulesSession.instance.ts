import { GENERATORS } from "../../../shared/audio/generators"
import { makeVoiceAudio, type Warn } from "../audio/voice.audio"
import { makeInstantiate, makeRelease } from "./instantiate.adapter"
import { makeModulesSession, type ModulesSession } from "./modulesSession.adapter"

const warn: Warn = message => console.warn(message)

const voices = makeVoiceAudio(() => useAudio().context, GENERATORS, warn)

export const openModulesSession = (): ModulesSession =>
  makeModulesSession(makeInstantiate(voices, warn), makeRelease(voices))
