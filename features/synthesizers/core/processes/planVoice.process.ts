import { toGeneratorName } from "../../../shared/data/GeneratorName.type"
import { ko, ok, type Result } from "../../../shared/results/result"
import type { Mapper } from "../../../shared/types/mapper.type"
import type { LinkPlan, NodePlan, ParameterPlan, VoicePlan } from "../data/VoicePlan.type"
import { toLinkTarget } from "../shared/linkTarget"

type NodeTemplate = { name: string, generator: string }
type LinkEnd = { node: string, index: number }
type LinkTemplate = { from: LinkEnd, to: LinkEnd }
type ParameterTemplate = { targets: readonly string[], field: string, value: number }

export type VoiceTemplate = {
  nodes: readonly NodeTemplate[]
  links: readonly LinkTemplate[]
  parameters: readonly ParameterTemplate[]
}
export type PlannedVoice = { plan: VoicePlan, ignoredLinks: string[] }
export type UnknownGenerators = { unknown: string[] }
export type PlanVoiceFct = (template: VoiceTemplate) => Result<PlannedVoice, UnknownGenerators>

export const planVoice: PlanVoiceFct = template =>
  planNodes(template.nodes).flatMap(nodes => {
    const names = new Set(nodes.map(({ name }) => name))
    const { links, ignoredLinks } = planLinks(template.links, names)
    const parameters = planParameters(template.parameters, names)
    return ok({ plan: { nodes, parameters, links }, ignoredLinks })
  })

const planNodes: Mapper<readonly NodeTemplate[], Result<NodePlan[], UnknownGenerators>> = templates => {
  const nodes: NodePlan[] = []
  const unknown: string[] = []
  for (const { name, generator } of templates) {
    const known = toGeneratorName(generator)
    if (known.ok) nodes.push({ name, generator: known.orNull() })
    else unknown.push(generator)
  }
  return unknown.length > 0 ? ko({ unknown }) : ok(nodes)
}

type PlannedLinks = { links: LinkPlan[], ignoredLinks: string[] }

const planLinks = (templates: readonly LinkTemplate[], names: ReadonlySet<string>): PlannedLinks => {
  const links: LinkPlan[] = []
  const ignoredLinks: string[] = []
  for (const template of templates) {
    const link = toLinkPlan(template)
    if (names.has(link.from) && names.has(link.to)) links.push(link)
    else ignoredLinks.push(`${template.from.node} -> ${template.to.node}`)
  }
  return { links, ignoredLinks }
}

const toLinkPlan: Mapper<LinkTemplate, LinkPlan> = ({ from, to }) => {
  const target = toLinkTarget(to.node)
  const origin = { from: from.node, output: from.index }
  return target.kind === "param"
    ? { kind: "param", ...origin, to: target.node, field: target.field }
    : { kind: "node", ...origin, to: target.node, input: to.index }
}

const planParameters = (templates: readonly ParameterTemplate[], names: ReadonlySet<string>): ParameterPlan[] =>
  templates.flatMap(({ targets, field, value }) =>
    targets.filter(node => names.has(node)).map(node => ({ node, field, value })))