import type { ListStatus } from "./ListStatus.type"

export type LoadedResource = "synthesizer" | "modules" | "processors" | "cables"

export type LoadingState = Readonly<Record<LoadedResource, ListStatus>>