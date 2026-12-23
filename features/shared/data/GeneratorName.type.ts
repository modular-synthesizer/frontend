import { ko, ok, type Result } from "../results/result"
import type { Mapper } from "../types/mapper.type"

export const GENERATOR_NAMES = [
  "bandpassBiquad", "bitcrusher", "clock", "createAnalyser", "createConstantSource", "createDelay", "createGain",
  "createMicrophone", "createMitigator", "createMutedGain", "createOutput", "createSawtoothOscillator",
  "createSineOscillator", "createSquareOscillator", "createTriangleOscillator", "createVoltPerOctave", "envelope",
  "gate", "highpassBiquad", "lowpassBiquad", "millicentMitigator", "pilotedSawtoothOscillator",
  "pilotedSineOscillator", "pilotedSquareOscillator", "pilotedTriangleOscillator", "pulse", "sequencer",
] as const

export type GeneratorName = typeof GENERATOR_NAMES[number]

export type UnknownGenerator = "generator.unknown"

export const toGeneratorName: Mapper<string, Result<GeneratorName, UnknownGenerator>> = name => {
  return (GENERATOR_NAMES as readonly string[]).includes(name) ? ok(name as GeneratorName) : ko("generator.unknown")
}