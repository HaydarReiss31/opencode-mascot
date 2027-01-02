# 🍡 opencode-mascot (Mochi Edition)

> OpenCode v2 TUI 吉祥物插件 — 一只可爱的单吉祥物，忙碌时拿起笔记本电脑打字。

本项目源自 [`mingxy/opencode-mascot`](https://github.com/mangxy/opencode-mascot)（MIT），现已改为单吉祥物设计，并以 **GPL-3.0-only** 发布；原始 MIT 许可证保留在 [`LICENSE-MIT`](./LICENSE-MIT)。

## ✨ 特性

- **单一吉祥物 Mochi**：11×5 等宽 Unicode 方块风格，固定单一颜色 `#EEEEEE`（匹配 OpenCode logo 的黑白灰配色），拖拽或忙碌时也不变色；包含 default / blink / happy / waiting / sleeping 表情。
- **子代理小伙伴**：调用子代理（child session 忙碌）时，主 Mochi 旁边会出现一只 7×4 的小 Mochi（中性灰 `#AEAEAE`），同时打开 7×3 迷你笔记本；子代理空闲后自动消失，最多并排显示 4 只。
- **忙碌打字笔记本**：监听 `session.status` 与 `session.execution.*`，并用 `session.status()` 每 500 ms 同步兜底；会话忙碌时立即原地拿起 11×4 笔记本敲键盘，空闲时收起，不会下坠或移位。笔记本屏幕提示符会显示当前工具：bash/shell 用 `$`，edit/write/patch 用 `✎`，read/grep/glob/list 用 `⌕`，其他工具用 `⚙`，工具间隙用 `❯`。
- **等待权限确认**：收到当前会话的 `permission.asked` 时，Mochi 收起笔记本并显示 `waiting` 表情（头顶 `!`）；`permission.replied` 后立即重新打开笔记本继续打字，若会话先空闲则回到 idle。
- **动画**：眨眼、呼吸、随机表情、走路、跳跃、自动睡觉、拖拽惊慌表情、边缘躲猫猫。
- **移除了自动触发的 pad/box/机箱/炸弹/散架彩蛋**，并清理了不再使用的道具与旧代码，只保留打字笔记本。
- **交互**：右键拖动移动，双击弹跳 + 开心表情；命令面板提供显示、走路两个开关。

## 📦 安装（OpenCode v2）

```bash
opencode plugin add https://github.com/HaydarReiss31/opencode-mascot.git
```

或在 `~/.config/opencode/cli.json` 的 `plugins` 中加入：

```json
"https://github.com/HaydarReiss31/opencode-mascot.git"
```

重启 OpenCode 或运行 `opencode reload`。

## 📄 License

**GPL-3.0-only** © [HaydarReiss31](https://github.com/HaydarReiss31)

包含来自 [`mingxy/opencode-mascot`](https://github.com/mangxy/opencode-mascot) 的 MIT 代码；原始版权和许可声明保留在 [`LICENSE-MIT`](./LICENSE-MIT)。
