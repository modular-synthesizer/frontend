import { describe, expect, it } from "vitest"
import { deepFreeze } from "../../../../shared/__tests__/utils/deepFreeze"
import { ko, ok } from "../../../../shared/results/result"
import { planVoice, type VoiceTemplate } from "../planVoice.process"

const nodes = [
  { name: "osc", generator: "createSineOscillator" },
  { name: "filter", generator: "lowpassBiquad" },
  { name: "out", generator: "createGain" },
]

const validLink = { from: { node: "filter", index: 0 }, to: { node: "out", index: 0 } }
const validPlan = { kind: "node", from: "filter", output: 0, to: "out", input: 0 }

const template = (overrides: Partial<VoiceTemplate> = {}): VoiceTemplate =>
  deepFreeze({ nodes, links: [], parameters: [], ...overrides })

const planned = (plan: object, ignoredLinks: string[] = []) =>
  ok({ plan: { nodes, links: [], parameters: [], ...plan }, ignoredLinks })

describe("planVoice", () => {
  describe("nodes", () => {
    it("keeps the known nodes in order, with their generators", () => {
      expect(planVoice(template())).toEqual(planned({ nodes }))
    })
    it("fails with every unknown generator", () => {
      const first = { name: "noise", generator: "whitenoise" }
      const second = { name: "other", generator: "constructor" }
      expect(planVoice(template({ nodes: [ first, ...nodes, second ] }))).toEqual(ko({ unknown: [ "whitenoise", "constructor" ] }))
    })
  })

  describe("links", () => {
    it("plans a link between two nodes", () => {
      const links = [ { from: { node: "osc", index: 1 }, to: { node: "filter", index: 2 } } ]
      expect(planVoice(template({ links })))
        .toEqual(planned({ links: [ { kind: "node", from: "osc", output: 1, to: "filter", input: 2 } ] }))
    })
    it("plans a link to a parameter", () => {
      const links = [ { from: { node: "osc", index: 1 }, to: { node: "filter.frequency", index: 2 } } ]
      const expected = planned({ links: [ { kind: "param", from: "osc", output: 1, to: "filter", field: "frequency" } ] })
      expect(planVoice(template({ links }))).toEqual(expected)
    })
    it("ignores a link with a missing origin, and keeps the others", () => {
      const links = [ { from: { node: "missing", index: 0 }, to: { node: "filter", index: 0 } }, validLink ]
      expect(planVoice(template({ links }))).toEqual(planned({ links: [ validPlan ] }, [ "missing -> filter" ]))
    })
    it("ignores a link with a missing target, and keeps the others", () => {
      const links = [ { from: { node: "osc", index: 0 }, to: { node: "missing.frequency", index: 0 } }, validLink ]
      expect(planVoice(template({ links }))).toEqual(planned({ links: [ validPlan ] }, [ "osc -> missing.frequency" ]))
    })
  })

  describe("parameters", () => {
    it("plans one entry for each target of a parameter", () => {
      const parameters = [ { targets: [ "osc", "filter" ], field: "frequency", value: 440 } ]
      expect(planVoice(template({ parameters }))).toEqual(planned({ parameters: [
        { node: "osc", field: "frequency", value: 440 },
        { node: "filter", field: "frequency", value: 440 },
      ] }))
    })
    it("only keeps the existing targets of a parameter", () => {
      const parameters = [ { targets: [ "missing", "filter" ], field: "frequency", value: 440 } ]
      const expected = planned({ parameters: [ { node: "filter", field: "frequency", value: 440 } ] })
      expect(planVoice(template({ parameters }))).toEqual(expected)
    })
  })
})