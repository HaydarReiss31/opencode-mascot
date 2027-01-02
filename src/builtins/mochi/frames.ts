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

const waitingFrame = [
  "  ▄  !  ▄  ",
  " ▄▟█████▙▄ ",
  " ▐ ◕ ─ ◕ ▌ ",
  "  ▜█████▛  ",
  "   ▝▘ ▝▘   ",
];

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
  waiting: waitingFrame,
  sleeping: sleepingFrame,
};
