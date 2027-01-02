# 🍡 opencode-mascot (Mochi Edition)

> OpenCode v2 TUI mascot plugin — one cute mascot that lives in your terminal, holds a laptop and types while you wait.

This project started as a fork of [`mingxy/opencode-mascot`](https://github.com/mangxy/opencode-mascot) (MIT). It now has its own single-mascot design and is distributed under **GPL-3.0-only**; the original MIT license text is preserved in [`LICENSE-MIT`](./LICENSE-MIT).

---

## ✨ Features

### 🍡 Mochi — Single Built-in Mascot

Mochi is a soft round creature with tiny ears and stubby feet, drawn in monochrome Unicode blocks (11×5 cells, single `#FFB38A` warm peach color):

| Frame | Use |
|-------|-----|
| `default` | Idle / busy / work |
| `blink` | Random blinking |
| `happy` | Double-click reaction / celebration |
| `thinking` | Thinking state |
| `sleeping` | Idle timeout |
| `scared` | Phase machine blackout |

### 💻 Busy Typing Laptop

As soon as a session becomes busy (`session.status` + `session.execution.*`), Mochi pulls out a laptop and starts typing:

- Laptop is 11×4, held in front of the body (`position: "hold"`), so only Mochi's ears and face peek over it.
- Screen line is typed character by character and keyboard keys light up left-to-right (8 frames / 220 ms).
- Stays visible for the whole busy period and disappears on idle.
- Random Phase Machine easter eggs are delayed by **30 seconds** so normal questions always show the typing laptop first.

### 🎬 Animations

- Blink, random expressions, breathing, walking, jumping, auto-sleep
- Double-click reaction: bounce + happy face
- Drag: 8-color flash, panic face, alien-text speech bubble
- Fall apart, reassemble, bomb drop and scatter
- Peek-a-boo at sidebar edges

### 📦 Props (4)

| Prop | Description |
|------|-------------|
| **Typing Laptop** | 11×4, held in front while busy — automatic |
| **Monitor** | 16×5, side-right — alternate busy prop / phase machine |
| **Pad** | 18×9, front, 16-frame mini-game loop (star chase / snack break) |
| **Box** | 14×8, side-left — idle surprise + home startup |

### 🔄 Phase Machine Easter Eggs

Random busy-time skits (toggle with `Mascot: Toggle easter eggs`):

- **Phase 1–2:** Mochi jumps on a PC case, climbs a golden ladder, dives into the case, then a vibe-coding monitor runs
- **Phase 3:** Pad peek-a-boo mini-game
- **Bomb:** Explosion scatter animation

Easter eggs trigger at most once after 30 seconds of continuous busy.

### 🖱️ Interactions

| Action | Effect |
|--------|--------|
| **Right-click + drag** | Move Mochi anywhere |
| **Double-click** | Bounce + happy reaction |
| **Drag to sidebar edge** | Peek-a-boo hide/return |
| **Drag** | Color flash + panic face + "let go" bubble |

### ⌨️ Commands

| Command | Description |
|---------|-------------|
| `Mascot: Toggle visibility` | Show/hide Mochi entirely |
| `Mascot: Toggle easter eggs` | Enable/disable Phase Machine skits |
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
│   │   ├── celebration-bus.ts       # Module-level event bus
│   │   ├── mascot-state.ts          # Shared signals
│   │   ├── updater.ts               # npm auto-update
│   │   └── logger.ts                # File logger
│   ├── components/
│   │   ├── home-mascot.tsx          # Home page Mochi
│   │   └── sidebar-mascot.tsx       # Work page Mochi
│   └── builtins/
│       ├── mochi/                   # Mochi frames, effects, pad frames
│       └── props/                   # typing-laptop, laptop, pc-case, pad, box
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
    signals: [],
    timers: [],
    render(lines, ctx) { return lines; },
  },
};
```

All built-in animations (blink/breath/walk/jump/sleep/drag/flash/bomb/scatter) work automatically.

## 📄 License

**GPL-3.0-only** © [HaydarReiss31](https://github.com/HaydarReiss31)

Contains code originally from [`mingxy/opencode-mascot`](https://github.com/mangxy/opencode-mascot) under the MIT License; the original copyright and permission notice are preserved in [`LICENSE-MIT`](./LICENSE-MIT).

## 🔗 Links

- [GitHub](https://github.com/HaydarReiss31/opencode-mascot)
- [中文说明](./README_zh-CN.md)
