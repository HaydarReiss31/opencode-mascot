// mochi pad frames — star chase & snack break mini-games

const W = 12;

const OUTER_TOP = "╭.•" + "─".repeat(14) + "╮";
const INNER_TOP = "│ ┌" + "─".repeat(W) + "┐ │";
const INNER_BOT = "│ └" + "─".repeat(W) + "┘ │";
const DOT_ROW = "│ " + " ".repeat(6) + "◉" + " ".repeat(7) + " │";
const OUTER_BOT = "╰" + "─".repeat(16) + "╯";

const scr = (rows: string[]) =>
  rows.map((r) => "│ │" + r.padEnd(W) + "│ │");

const games: string[][] = [
  // star chase
  ["  ☆  ᶜʰᵃˢᵉ ", "(◕‿◕) → ☆  ", "  ˢ:0     ", "           "],
  ["  ☆       ", "(◕‿◕)→  ☆  ", "  ˢ:1     ", "           "],
  ["  ☆       ", "(◕ω◕) → ☆  ", "  ˢ:2     ", "  ˢʰⁱⁿʸ~   "],
  ["  ☆       ", "(ˆωˆ)  ✦   ", "  ˢ:3     ", "  ᵍᵒᵗ ⁱᵗ!  "],
  ["  ☆       ", "(ˆ▽ˆ)  ✦   ", "  ˢ:4     ", "  ʸᵃʸ~     "],
  ["  ☆       ", "(×_×)      ", "  ᵐⁱˢˢ   ", "  ᵒᵒᵖˢ~    "],
  ["  ☆       ", "(⊙_⊙)      ", "  ᵐⁱˢˢ   ", "  ʰᵐᵐ...   "],
  ["  ☆  ʳᵉˢᵗ ", "(◡‿◡)      ", "  ᶻᶻᶻ    ", "           "],
  // snack break
  ["  ✦  ˢⁿᵃᶜᵏ", "(◕▽◕) ◯    ", "  ᵈ:0     ", "           "],
  ["  ✦       ", "(◕‿◕) ◯◯   ", "  ᵈ:1     ", "  ʸᵘᵐ~     "],
  ["  ✦       ", "(◕ω◕) ◯◯◯  ", "  ᵈ:2     ", "  ᵐᵘⁿᶜʰ!   "],
  ["  ✦       ", "(ˆωˆ) ◯◯   ", "  ᵈ:3     ", "  ᵗᵃˢᵗʸ~   "],
  ["  ✦       ", "(ˆ▽ˆ) ◯    ", "  ᵈ:4     ", "  ˢᵒ ᵍᵒᵒᵈ  "],
  ["  ✦       ", "(ˆ▽ˆ)      ", "  ᶠᵘˡˡ    ", "  ʸᵃʸ~     "],
  ["  ✦       ", "(⊙_⊙)      ", "  ᵒᵒᵖˢ    ", "  ᵉᵐᵖᵗʸ~   "],
  ["  ✦  ʳᵉˢᵗ ", "(◡‿◡)      ", "  ᶻᶻᶻ    ", "           "],
];

export const mochiPadFrames: string[][] = games.map((rows) => [
  OUTER_TOP,
  INNER_TOP,
  ...scr(rows),
  INNER_BOT,
  DOT_ROW,
  OUTER_BOT,
]);
