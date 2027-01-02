import type { PropPack } from "../../core/types";

/**
 * 手持笔记本 — busy 状态自动出现
 *
 * 尺寸: 11 宽 × 4 高（和 11×5 角色同宽，叠在身体位置）
 * 结构: 屏幕框 + 2 行屏幕内容 + 键盘底边
 * 动画: 8 帧循环，屏幕逐行敲字 + 键盘按键高亮从左到右移动
 * position: "hold" 由 sidebar 绘制在角色身前（盖住身体，只露出头和脸）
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
  trigger: "busy",
  position: "hold",
  weight: 0,
};
