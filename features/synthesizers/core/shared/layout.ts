import type { Placement } from "../data/Placement.type"
import { RACK_HEIGHT, SLOT_SIZE } from "./Constants"
import { toPosition } from "./rack"

export type Box = { x: number, y: number, width: number, height: number }

export type ModuleBoxFct = (placement: Placement, slots: number) => Box

export const moduleBox: ModuleBoxFct = (placement, slots) => ({
  ...toPosition(placement),
  height: RACK_HEIGHT,
  width: slots * SLOT_SIZE,
})