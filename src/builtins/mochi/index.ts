import type { MascotPack, EffectRenderCtx } from "../../core/types";
import { frames } from "./frames";

const PANIC_FACE = " ▐ ° □ ° ▌ ";
const PEEK_FACE = " ▐ ◔ ‿ ◔ ▌ ";

const mochiEffects: MascotPack["effects"] = {
  signals: [
    { name: "earTwitch", initial: false },
    { name: "sparkle", initial: false },
    { name: "peekingPad", initial: false },
  ],

  timers: [
    {
      interval: 2600,
      update(ctx) {
        if (Math.random() < 0.25) {
          ctx.set("earTwitch", true);
          setTimeout(() => ctx.set("earTwitch", false), 180);
        }
      },
    },
    {
      interval: 3000,
      update(ctx) {
        if (ctx.state === "idle" && Math.random() < 0.2) {
          ctx.set("sparkle", true);
          setTimeout(() => ctx.set("sparkle", false), 900);
        }
      },
    },
  ],

  render(lines: string[], ctx: EffectRenderCtx): string[] {
    const { state, dragging, get } = ctx;
    let result = [...lines];

    if (dragging) {
      const faceIdx = result.findIndex((l) => l.includes("▐") && l.includes("▌"));
      if (faceIdx >= 0) result[faceIdx] = PANIC_FACE;
      return result;
    }

    const peekingPad = get("peekingPad") as boolean;
    if (peekingPad) {
      const faceIdx = result.findIndex((l) => l.includes("▐") && l.includes("▌"));
      if (faceIdx >= 0) result[faceIdx] = PEEK_FACE;
    }

    const earTwitch = get("earTwitch") as boolean;
    if (earTwitch) {
      const earRow = result.findIndex((l) => l.includes("▄") && l.includes("▄ "));
      if (earRow >= 0) {
        result[earRow] = result[earRow].replace("▄", "▟");
      }
    }

    const sparkle = get("sparkle") as boolean;
    if (sparkle && state === "idle") {
      const earRow = result.findIndex((l) => l.includes("▄") && l.includes("▄ "));
      if (earRow >= 0) {
        result[earRow] = result[earRow].replace("▄", "✦");
      }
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
    defaultFg: "#D97757",
  },

  animations: {
    blinkInterval: 2500,
    blinkChance: 0.3,
    expressionInterval: 8000,
    idleTimeout: 90000,
  },

  effects: mochiEffects,
};
