import type { PropPack } from "./types";
import { typingLaptopProp } from "../builtins/props/typing-laptop";

const PROPS: Record<string, PropPack> = {
  "typing-laptop": typingLaptopProp,
};

export function getProp(name: string): PropPack | undefined {
  return PROPS[name];
}
