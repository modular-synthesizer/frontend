import type { GeneratorName } from "../../../shared/data/GeneratorName.type"

export type NodePlan = { name: string, generator: GeneratorName }

export type LinkPlan =
  | { kind: "node", from: string, output: number, to: string, input: number }
  | { kind: "param", from: string, output: number, to: string, field: string }

export type ParameterPlan = { node: string, field: string, value: number }

export type VoicePlan = { nodes: NodePlan[], parameters: ParameterPlan[], links: LinkPlan[] }