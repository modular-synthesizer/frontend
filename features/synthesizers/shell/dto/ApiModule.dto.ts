import type { HttpError } from "../../../shared/http/http"
import { ko, ok, type Result } from "../../../shared/results/result"
import { isNumber, isObject, isString } from "./guards"

export type ApiInnerNode = { id: string, name: string, generator: string }
export type ApiInnerLinkEnd = { node: string, index: number }
export type ApiInnerLink = { id: string, from: ApiInnerLinkEnd, to: ApiInnerLinkEnd }
export type ApiParameter = {
  id: string, name: string, field: string, targets: string[],
  value: number, default: number, minimum: number, maximum: number, step: number, precision: number, t: number
}
export type ApiPort = { id: string, name: string, target: string, index: number, kind: "input" | "output" }
export type ApiControl = { id: string, component: string, payload: Record<string, string | number> }

export type ApiModule = {
  id: string, type: string, category: string,
  slot: number, rack: number, slots: number, voices: number,
  nodes: ApiInnerNode[], links: ApiInnerLink[], parameters: ApiParameter[], ports: ApiPort[], controls: ApiControl[]
}

export type ParseModulesFct = (payload: unknown) => Result<ApiModule[], HttpError>

const INVALID_PAYLOAD: HttpError = { status: 500, key: "unknown", message: "unknown" }

type Parser<T> = (candidate: unknown) => T[]

const toEvery = <T>(candidates: unknown, to: Parser<T>): T[] | undefined => {
  if (!Array.isArray(candidates)) return undefined
  const parsed = candidates.flatMap(to)
  return parsed.length === candidates.length ? parsed : undefined
}

const isStringArray = (value: unknown): value is string[] => Array.isArray(value) && value.every(isString)

const isPortKind = (value: unknown): value is ApiPort["kind"] => value === "input" || value === "output"

const isControlPayload = (value: unknown): value is ApiControl["payload"] =>
  isObject(value) && Object.values(value).every(entry => isString(entry) || isNumber(entry))

const toNode: Parser<ApiInnerNode> = candidate => {
  if (!isObject(candidate)) return []
  const { id, name, generator } = candidate
  if (!isString(id) || !isString(name) || !isString(generator)) return []
  return [ { id, name, generator } ]
}

const toLinkEnd: Parser<ApiInnerLinkEnd> = candidate => {
  if (!isObject(candidate)) return []
  const { node, index } = candidate
  if (!isString(node) || !isNumber(index)) return []
  return [ { node, index } ]
}

const toLink: Parser<ApiInnerLink> = candidate => {
  if (!isObject(candidate)) return []
  const { id } = candidate
  const [ from ] = toLinkEnd(candidate.from)
  const [ to ] = toLinkEnd(candidate.to)
  if (!isString(id) || from === undefined || to === undefined) return []
  return [ { id, from, to } ]
}

const toParameter: Parser<ApiParameter> = candidate => {
  if (!isObject(candidate)) return []
  const { id, name, field, targets, value, default: byDefault, minimum, maximum, step, precision, t } = candidate
  if (!isString(id) || !isString(name) || !isString(field) || !isStringArray(targets)) return []
  if (!isNumber(value) || !isNumber(byDefault) || !isNumber(minimum) || !isNumber(maximum)) return []
  if (!isNumber(step) || !isNumber(precision)) return []
  return [ {
    id, name, field, targets, value, default: byDefault, minimum, maximum, step, precision,
    t: isNumber(t) ? t : 0
  } ]
}

const toPort: Parser<ApiPort> = candidate => {
  if (!isObject(candidate)) return []
  const { id, name, target, index, kind } = candidate
  if (!isString(id) || !isString(name) || !isString(target) || !isNumber(index) || !isPortKind(kind)) return []
  return [ { id, name, target, index, kind } ]
}

const toControl: Parser<ApiControl> = candidate => {
  if (!isObject(candidate)) return []
  const { id, component, payload } = candidate
  if (!isString(id) || !isString(component) || !isControlPayload(payload)) return []
  return [ { id, component, payload } ]
}

const toModule: Parser<ApiModule> = candidate => {
  if (!isObject(candidate)) return []
  const { id, type, category, slot, rack, slots, voices } = candidate
  if (!isString(id) || !isString(type) || !isString(category)) return []
  if (!isNumber(slot) || !isNumber(rack) || !isNumber(slots) || !isNumber(voices)) return []
  const nodes = toEvery(candidate.nodes, toNode)
  const links = toEvery(candidate.links, toLink)
  const parameters = toEvery(candidate.parameters, toParameter)
  const ports = toEvery(candidate.ports, toPort)
  const controls = toEvery(candidate.controls, toControl)
  if (nodes === undefined || links === undefined || parameters === undefined) return []
  if (ports === undefined || controls === undefined) return []
  return [ { id, type, category, slot, rack, slots, voices, nodes, links, parameters, ports, controls } ]
}

export type ParseModuleFct = (candidate: unknown) => Result<ApiModule, HttpError>

export const parseModule: ParseModuleFct = candidate => {
  const parsed = toModule(candidate)
  return parsed[0] ? ok(parsed[0]) : ko(INVALID_PAYLOAD)
}

export const parseModules: ParseModulesFct = payload =>
  Array.isArray(payload)
    ? ok<ApiModule[], HttpError>(payload.flatMap(toModule))
    : ko<ApiModule[], HttpError>(INVALID_PAYLOAD)