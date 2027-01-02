//     01234567890
const defaultFrame = [
  "  ▄     ▄  ",
  " ▄▟█████▙▄ ",
  " ▐ ◕ ‿ ◕ ▌ ",
  "  ▜█████▛  ",
  "   ▝▘ ▝▘   ",
];

const blinkFrame = [
  "  ▄     ▄  ",
  " ▄▟█████▙▄ ",
  " ▐ ─ ‿ ─ ▌ ",
  "  ▜█████▛  ",
  "   ▝▘ ▝▘   ",
];

const happyFrame = [
  "  ▄     ▄  ",
  " ▄▟█████▙▄ ",
  " ▐ ◠ ω ◠ ▌ ",
  "  ▜█████▛  ",
  "   ▝▘ ▝▘   ",
];

// Dots build up → question mark pops → sparkles around it
const thinkingFrames = [
  [
    "  ▄  ·  ▄  ",
    " ▄▟█████▙▄ ",
    " ▐ ◔ ─ ◔ ▌ ",
    "  ▜█████▛  ",
    "   ▝▘ ▝▘   ",
  ],
  [
    "  ▄ · · ▄  ",
    " ▄▟█████▙▄ ",
    " ▐ ◔ ‿ ◔ ▌ ",
    "  ▜█████▛  ",
    "   ▝▘ ▝▘   ",
  ],
  [
    "  ▄ ··· ▄  ",
    " ▄▟█████▙▄ ",
    " ▐ ◕ ─ ◕ ▌ ",
    "  ▜█████▛  ",
    "   ▝▘ ▝▘   ",
  ],
  [
    "  ▄  ?  ▄  ",
    " ▄▟█████▙▄ ",
    " ▐ ◔ ‿ ◔ ▌ ",
    "  ▜█████▛  ",
    "   ▝▘ ▝▘   ",
  ],
  [
    "  ▄ ·?· ▄  ",
    " ▄▟█████▙▄ ",
    " ▐ ◕ ─ ◕ ▌ ",
    "  ▜█████▛  ",
    "   ▝▘ ▝▘   ",
  ],
];

const thinkingFrame = thinkingFrames[0];

const sleepingFrame = [
  "  ▄  ᶻ  ▄  ",
  " ▄▟█████▙▄ ",
  " ▐ ◡ ‿ ◡ ▌ ",
  "  ▜▒▒▒▒▒▛  ",
  "   ▝▘ ▝▘   ",
];

export const frames = {
  default: defaultFrame,
  blink: blinkFrame,
  happy: happyFrame,
  thinking: thinkingFrame,
  thinkingFrames,
  sleeping: sleepingFrame,
};
