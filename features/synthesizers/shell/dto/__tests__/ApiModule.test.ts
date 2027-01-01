import { describe, expect, it } from "vitest"
import { parseModule, parseModules } from "../ApiModule.dto"
import { deepFreeze } from "../../../../shared/__tests__/utils/deepFreeze"
import { ko, ok } from "../../../../shared/results/result"

const node = { id: "node.a", name: "oscillator", generator: "VCO" }
const link = { id: "link.a", from: { node: "node.a", index: 0 }, to: { node: "node.b", index: 1 } }
const parameter = {
  id: "parameter.a", name: "frequency", field: "frequency", targets: [ "node.a" ],
  value: 440, default: 440, minimum: 20, maximum: 20000, step: 1, precision: 0, t: 1700000000000
}
const port = { id: "port.a", name: "output", target: "node.a", index: 0, kind: "output" }
const control = { id: "control.a", component: "Knob", payload: { target: "frequency", x: 10, y: 20 } }
const module = {
  id: "module.a", type: "VCO", category: "sources",
  slot: 0, rack: 1, slots: 4, voices: 8,
  nodes: [ node ], links: [ link ], parameters: [ parameter ], ports: [ port ], controls: [ control ]
}

describe("parseModules", () => {
  it("parses a complete module, excluding the ignored fields", () => {
    const payload = deepFreeze([ {
      ...module, synthesizer_id: "synthesizer.a", nodes: [ { ...node, x: 10, y: 20, polyphonic: true } ]
    } ])
    expect(parseModules(payload)).toEqual(ok([ module ]))
  })
  it("returns an error if the payload is not an array", () => {
    expect(parseModules(null)).toEqual(ko({ status: 500, key: "unknown", message: "unknown" }))
  })
  it("does not include a module without an id, and keeps the others", () => {
    const payload = deepFreeze([ { ...module, id: undefined }, module ])
    expect(parseModules(payload)).toEqual(ok([ module ]))
  })
  it.each([ "slot", "rack", "slots", "voices" ])("does not include a module whose %s is not a number", field => {
    const payload = deepFreeze([ { ...module, [field]: "1" }, module ])
    expect(parseModules(payload)).toEqual(ok([ module ]))
  })
  it("does not include a module with a parameter without field", () => {
    const payload = deepFreeze([ { ...module, parameters: [ { ...parameter, field: undefined }, parameter ] }, module ])
    expect(parseModules(payload)).toEqual(ok([ module ]))
  })
  it("does not include a module with a port of an unknown kind", () => {
    const payload = deepFreeze([ { ...module, ports: [ { ...port, kind: "sideways" }, port ] }, module ])
    expect(parseModules(payload)).toEqual(ok([ module ]))
  })
  it("does not include a module with a link whose destination index is not a number", () => {
    const invalid = { ...link, to: { node: "node.b", index: "1" } }
    const payload = deepFreeze([ { ...module, links: [ invalid, link ] }, module ])
    expect(parseModules(payload)).toEqual(ok([ module ]))
  })
  it("does not include a module with a node whose generator is not a string", () => {
    const payload = deepFreeze([ { ...module, nodes: [ { ...node, generator: 42 }, node ] }, module ])
    expect(parseModules(payload)).toEqual(ok([ module ]))
  })
  it("does not include a module with a control whose payload is not an object", () => {
    const payload = deepFreeze([ { ...module, controls: [ { ...control, payload: "frequency" }, control ] }, module ])
    expect(parseModules(payload)).toEqual(ok([ module ]))
  })
  it.each([
    [ "missing", undefined ], [ "an ISO string", "2026-11-28T10:00:00.000Z" ]
  ])("sets the timestamp of a parameter to zero when it is %s", (_, t) => {
    const payload = deepFreeze([ { ...module, parameters: [ { ...parameter, t } ] } ])
    expect(parseModules(payload)).toEqual(ok([ { ...module, parameters: [ { ...parameter, t: 0 } ] } ]))
  })
})

describe("parseModule", () => {
  const error = ko({ status: 500, key: "unknown", message: "unknown" })

  it("parses a complete module, excluding the ignored fields", () => {
    const payload = deepFreeze({ ...module, synthesizer_id: "synthesizer.a" })
    expect(parseModule(payload)).toEqual(ok(module))
  })
  it("returns an error if the payload is null", () => {
    expect(parseModule(null)).toEqual(error)
  })
  it("returns an error if a port of the module is invalid", () => {
    const payload = deepFreeze({ ...module, ports: [ { ...port, kind: "sideways" }, port ] })
    expect(parseModule(payload)).toEqual(error)
  })
})