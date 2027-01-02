import type { MascotPack } from "./types"
import { mochiPack } from "../builtins/mochi"

const BUILTINS: Record<string, MascotPack> = {
  mochi: mochiPack,
}

export function loadAllMascots(): Record<string, MascotPack> {
  return { ...BUILTINS }
}
