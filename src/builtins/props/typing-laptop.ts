import type { PropPack } from "../../core/types";

/**
 * 手持笔记本 — 首个工具执行后自动出现
 *
 * 尺寸: 11 宽 × 4 高（和 11×5 角色同宽，叠在身体位置）
 * 结构: 屏幕框 + 2 行屏幕内容 + 键盘底边
 * 动画: 8 帧循环，屏幕逐行敲字 + 键盘按键高亮从左到右移动
 * 位置: 固定举在角色身前（sidebar 绘制在 posY + 3，盖住身体，只露出头和脸）
 */

const INNER = 9;
const TOP = "╭────●────╮";

const scr = (a: string, b: string): string[] => [
  "│" + a.padEnd(INNER) + "│",
  "│" + b.padEnd(INNER) + "│",
];

const keys = (pattern: string): string => "╰" + pattern + "╯";

const frames: string[][] = [
  [TOP, ...scr("❯", ""), keys("▣▣▢▢▢▢▢▢▢")],
  [TOP, ...scr("❯ ░", ""), keys("▢▣▣▢▢▢▢▢▢")],
  [TOP, ...scr("❯ ░░", ""), keys("▢▢▣▣▢▢▢▢▢")],
  [TOP, ...scr("❯ ░░ ░", ""), keys("▢▢▢▣▢▣▢▢▢")],
  [TOP, ...scr("❯ ░░ ░░", ""), keys("▢▢▢▢▣▢▣▢▢")],
  [TOP, ...scr("❯ ░░ ░░ ░", "  ░░"), keys("▢▢▢▢▢▣▢▣▢")],
  [TOP, ...scr("❯ ░░ ░░ ░", "  ░░ ▒"), keys("▢▢▢▢▢▢▣▢▣")],
  [TOP, ...scr("❯ ░░ ░░ ░", "  ░░ ▒▒"), keys("▢▢▢▢▢▢▢▣▣")],
];

export const typingLaptopProp: PropPack = {
  name: "typing-laptop",
  frames,
  frameInterval: 220,
};

/** Single-cell prompt icon shown on the laptop screen for the active tool. */
export function laptopGlyphForTool(name: string | null | undefined): string {
  if (!name) return "❯";
  const n = name.toLowerCase();
  if (/(^|[^a-z])(bash|shell|exec|terminal|command|run)/.test(n)) return "$";
  if (/(^|[^a-z])(edit|write|patch|apply|create|delete|move)/.test(n)) return "✎";
  if (/(^|[^a-z])(read|view|grep|glob|list|search|find|lsp|grep)/.test(n)) return "⌕";
  return "⚙";
}
