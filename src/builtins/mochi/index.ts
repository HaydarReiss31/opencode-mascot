import type { MascotPack, EffectRenderCtx } from "../../core/types";
import { frames } from "./frames";

const PANIC_FACE = " ▐ ° □ ° ▌ ";

const mochiEffects: MascotPack["effects"] = {
  render(lines: string[], ctx: EffectRenderCtx): string[] {
    const result = [...lines];
    if (ctx.dragging) {
      const faceIdx = result.findIndex((l) => l.includes("▐") && l.includes("▌"));
      if (faceIdx >= 0) result[faceIdx] = PANIC_FACE;
    }
    return result;
  },
};

export const mochiPack: MascotPack = {
  name: "mochi",
  displayName: "Mochi",
  version: "1.0.0",
  author: "HaydarReiss31",
  description: "A soft round mochi creature with tiny ears and stubby feet.",

  frames,

  colors: {
    defaultFg: "#EEEEEE",
  },

  animations: {
    blinkInterval: 2500,
    blinkChance: 0.3,
    expressionInterval: 8000,
    idleTimeout: 90000,
  },

  effects: mochiEffects,
};
