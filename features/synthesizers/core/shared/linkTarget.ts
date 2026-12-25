import type { Mapper } from "~/features/shared/types/mapper.type"

export type LinkTarget = { kind: "node", node: string } | { kind: "param", node: string, field: string }

export const toLinkTarget: Mapper<string, LinkTarget> = rawTarget => {
  const [ node = "", ...field ] = rawTarget.split(".")
  return field.length ? { kind: "param", node, field: field.join(".") } : { kind: "node", node }
}