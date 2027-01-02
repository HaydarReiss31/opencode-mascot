import type { PropPack } from "../../core/types";
import { mochiPadFrames } from "../mochi/frames-pad";

export const padProp: PropPack = {
  name: "pad",
  frames: mochiPadFrames,
  frameInterval: 1000,
  trigger: "busy",
  position: "front",
  weight: 0.3,
};
