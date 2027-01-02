/** @jsxImportSource @opentui/solid */

// ─── Companion mini mascot (shown while a subagent / child session is busy) ───

import { createSignal, onCleanup } from "solid-js";
import type { JSX } from "@opentui/solid";

export const MINI_COLOR = "#7AA2F7";

//     0123456
const defaultFrame = [
  " ▄   ▄ ",
  "▐◕ ‿ ◕▌",
  "▜█████▛",
  " ▝▘ ▝▘ ",
];

const blinkFrame = [
  " ▄   ▄ ",
  "▐─ ‿ ─▌",
  "▜█████▛",
  " ▝▘ ▝▘ ",
];

const happyFrame = [
  " ▄   ▄ ",
  "▐◠ ω ◠▌",
  "▜█████▛",
  " ▝▘ ▝▘ ",
];

const MINI_FRAMES = {
  default: defaultFrame,
  blink: blinkFrame,
  happy: happyFrame,
};

const MINI_LAPTOP_FRAMES: string[][] = [
  ["╭──●──╮", "│❯    │", "╰▣▢▢▢▢╯"],
  ["╭──●──╮", "│❯ ░  │", "╰▢▣▢▢▢╯"],
  ["╭──●──╮", "│❯ ░░ │", "╰▢▢▣▢▢╯"],
  ["╭──●──╮", "│❯ ░░ │", "╰▢▢▣▢▣╯"],
  ["╭──●──╮", "│❯ ░░░│", "╰▢▣▢▣▢╯"],
  ["╭──●──╮", "│❯ ░░░│", "╰▢▢▣▣▢╯"],
  ["╭──●──╮", "│❯ ░░▒│", "╰▢▢▢▣▣╯"],
  ["╭──●──╮", "│❯ ░▒▒│", "╰▣▢▢▢▣╯"],
];

const [miniSessions, setMiniSessions] = createSignal<string[]>([]);
const miniAddedAt = new Map<string, number>();

export const getMiniSessions = miniSessions;

export const addMiniSession = (id: string) => {
  if (!miniAddedAt.has(id)) miniAddedAt.set(id, Date.now());
  setMiniSessions((list) => (list.includes(id) ? list : [...list, id].slice(0, 4)));
};

export const removeMiniSession = (id: string) => {
  miniAddedAt.delete(id);
  setMiniSessions((list) => list.filter((x) => x !== id));
};

export const clearMiniSessions = () => {
  miniAddedAt.clear();
  setMiniSessions([]);
};

export const miniSessionAge = (id: string): number => {
  const t = miniAddedAt.get(id);
  return t === undefined ? Number.MAX_SAFE_INTEGER : Date.now() - t;
};

export function MiniMascot(props: { x: number; y: number; zIndex: number }): JSX.Element {
  const [frame, setFrame] = createSignal<keyof typeof MINI_FRAMES>("default");
  const [laptopFrame, setLaptopFrame] = createSignal(0);
  let blinkReset: ReturnType<typeof setTimeout> | null = null;

  const laptopTimer = setInterval(() => {
    setLaptopFrame((f) => (f + 1) % MINI_LAPTOP_FRAMES.length);
  }, 220);

  const blinkTimer = setInterval(() => {
    if (Math.random() < 0.35) {
      setFrame("blink");
      if (blinkReset) clearTimeout(blinkReset);
      blinkReset = setTimeout(() => {
        setFrame("default");
        blinkReset = null;
      }, 150);
    }
  }, 2600);

  onCleanup(() => {
    clearInterval(laptopTimer);
    clearInterval(blinkTimer);
    if (blinkReset) clearTimeout(blinkReset);
  });

  const charLines = () => MINI_FRAMES[frame()] ?? MINI_FRAMES.default;
  const laptopLines = () => MINI_LAPTOP_FRAMES[laptopFrame() % MINI_LAPTOP_FRAMES.length] ?? MINI_LAPTOP_FRAMES[0];

  return (
    <>
      <box
        position="absolute"
        left={props.x}
        top={props.y}
        zIndex={props.zIndex}
        flexDirection="column"
      >
        {charLines().map((line) => (
          <text selectable={false} fg={MINI_COLOR}>{line}</text>
        ))}
      </box>
      <box
        position="absolute"
        left={props.x}
        top={props.y + 2}
        zIndex={props.zIndex + 5}
        flexDirection="column"
      >
        {laptopLines().map((line) => (
          <text selectable={false} fg={MINI_COLOR}>{line}</text>
        ))}
      </box>
    </>
  );
}
