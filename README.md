# 🍡 opencode-mascot (Mochi Edition)

> OpenCode v2 TUI mascot plugin — one cute mascot that lives in your terminal, holds a laptop and types while you wait.

This project started as a fork of [`mingxy/opencode-mascot`](https://github.com/mangxy/opencode-mascot) (MIT). It now has its own single-mascot design and is distributed under **GPL-3.0-only**; the original MIT license text is preserved in [`LICENSE-MIT`](./LICENSE-MIT).

---

## ✨ Features

### 🍡 Mochi — Single Built-in Mascot

Mochi is a soft round creature with tiny ears and stubby feet, drawn in monochrome Unicode blocks (11×5 cells). It always uses one fixed monochrome color matching the OpenCode logo palette: `#EEEEEE` — no color flashing, even while dragging or working.

| Frame | Use |
|-------|-----|
| `default` | Idle / working |
| `blink` | Random blinking |
| `happy` | Double-click reaction / celebration |
| `waiting` | Permission request pending (`!` alert face) |
| `sleeping` | Idle timeout |

### 👥 Subagent Companion

When OpenCode launches a subagent (child session busy), a small 7×4 companion mascot appears next to Mochi in a softer neutral gray (`#AEAEAE`) and opens a mini 7×3 laptop too. It disappears as soon as the subagent session becomes idle; up to 4 parallel subagents are shown side by side.

### 💻 Busy Typing Laptop

As soon as a session becomes busy (`session.status` + `session.execution.*`, plus a 500 ms sync fallback with OpenCode's session status store), Mochi pulls out a laptop where it is standing and starts typing:

- Laptop is 11×4, held in front of the body, so only Mochi's ears and face peek over it.
- Screen line is typed character by character and keyboard keys light up left-to-right (8 frames / 220 ms).
- The prompt on the laptop screen changes to match the active tool: `$` for bash/shell, `✎` for edit/write/patch, `⌕` for read/grep/glob/list, `⚙` for other tools, `❯` while thinking between tools.
- Stays visible for the whole busy period and disappears on idle.
- Mochi does not jump or drop to another position when the laptop appears.
- Child/background sessions never hide the mascot or interrupt the laptop.

### ⏳ Permission Waiting

When OpenCode asks for permission (`permission.asked`) on the active session, Mochi tucks the laptop away and waits with the `waiting` frame (`!` alert face) instead of typing. As soon as the request is answered (`permission.replied`), the laptop comes back and typing resumes. If the session goes idle first, Mochi simply returns to idle.

### 🎬 Animations

- Blink, random expressions, breathing, walking, auto-sleep
- Double-click reaction: bounce + happy face
- Drag: panic face + cute speech bubble, same fixed color
- Peek-a-boo at sidebar edges

All self-triggered skits (tablet/pad peek-a-boo, box, PC case, bomb, fall-apart) were removed so the mascot stays calm and predictable.

### 📦 Props

| Prop | Description |
|------|-------------|
| **Typing Laptop** | 11×4, held in front while working — automatic |

The loader only ships the typing laptop; unused props and their frames were removed.

### 🖱️ Interactions

| Action | Effect |
|--------|--------|
| **Right-click + drag** | Move Mochi anywhere |
| **Double-click** | Bounce + happy reaction |
| **Drag to sidebar edge** | Peek-a-boo hide/return |
| **Drag** | Panic face + "let go" bubble (same fixed color) |

### ⌨️ Commands

| Command | Description |
|---------|-------------|
| `Mascot: Toggle visibility` | Show/hide Mochi entirely |
| `Mascot: Toggle walking` | Enable/disable idle walking |

---

## 📦 Installation (OpenCode v2)

```bash
opencode plugin add https://github.com/HaydarReiss31/opencode-mascot.git
```

Or add manually to `~/.config/opencode/cli.json`:

```json
{
  "$schema": "https://opencode.ai/v2/cli.json",
  "plugins": [
    "https://github.com/HaydarReiss31/opencode-mascot.git"
  ]
}
```

Restart OpenCode (or run `opencode reload`).

---

## 🛠️ Tech Stack

- TypeScript ESM
- `@opentui/solid` — SolidJS reactive TUI rendering
- `@opencode/plugin/tui` — OpenCode v2 TUI plugin API
- Zero runtime dependencies (peer deps only)

## 📂 Project Structure

```
opencode-mascot/
├── tui.tsx                          # Plugin entry, slots + commands
├── src/
│   ├── core/
│   │   ├── types.ts                 # MascotPack / PropPack / Effect types
│   │   ├── ascii-renderer.tsx       # Rendering engine + animation state
│   │   ├── mascot-loader.ts         # Built-in mascot loader (mochi)
│   │   ├── prop-loader.ts           # Built-in props registry
│   │   ├── celebration-bus.ts       # Version notification bus
│   │   ├── mascot-state.ts          # Shared signals
│   │   └── logger.ts                # File logger
│   ├── components/
│   │   ├── home-mascot.tsx          # Home page Mochi
│   │   ├── mini-mascot.tsx          # Subagent companion mini mascot
│   │   └── sidebar-mascot.tsx       # Work page Mochi
│   └── builtins/
│       ├── mochi/                   # Mochi frames + drag effect
│       └── props/                   # typing-laptop only
```

## 🎨 Custom Characters

Define a `MascotPack`:

```typescript
import type { MascotPack } from "@mingxy/opencode-mascot/types";

const myMascot: MascotPack = {
  name: "custom",
  displayName: "Kitty",
  version: "0.1.0",
  author: "you",
  description: "My custom mascot",
  frames: {
    default: ["  /\\_/\\  ", " ( o.o ) ", "  > ^ <  "],
    blink:   ["  /\\_/\\  ", " ( -.- ) ", "  > ^ <  "],
    happy:   ["  /\\_/\\  ", " ( ^ω^ ) ", "  > ^ <  "],
    sleeping:["  /\\_/\\  ", " ( -.- ) ", "  > z z  "],
  },
  colors: { defaultFg: "#FFB6C1" },
  effects: {
    render(lines, ctx) { return lines; },
  },
};
```

All built-in animations (blink/breath/walk/jump/sleep/drag/scatter) use the single fixed color from `colors.defaultFg`.

## 📄 License

**GPL-3.0-only** © [HaydarReiss31](https://github.com/HaydarReiss31)

Contains code originally from [`mingxy/opencode-mascot`](https://github.com/mangxy/opencode-mascot) under the MIT License; the original copyright and permission notice are preserved in [`LICENSE-MIT`](./LICENSE-MIT).

## 🔗 Links

- [GitHub](https://github.com/HaydarReiss31/opencode-mascot)
- [中文说明](./README_zh-CN.md)
