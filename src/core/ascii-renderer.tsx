/** @jsxImportSource @opentui/solid */

import { createSignal, onCleanup } from "solid-js";
import type { JSX } from "@opentui/solid";
import type { MascotPack, MascotState, EffectRenderCtx, PropPack } from "./types";
import { getProp as getBuiltinProp } from "./prop-loader";
import { log } from "./logger";
import { mascotVisible } from "./mascot-state";

const SUPERSCRIPT: Record<string, string> = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴",
  "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", ".": "·",
};

function toSuperscript(s: string): string {
  return s.split("").map(c => SUPERSCRIPT[c] ?? c).join("");
}

const STATE_TO_FRAME: Record<MascotState, string> = {
  idle: "default",
  busy: "default",
  happy: "happy",
  thinking: "thinking",
  sleeping: "sleeping",
};

const DEFAULT_ANIM = {
  blinkInterval: 2500,
  blinkChance: 0.3,
  expressionInterval: 8000,
  idleTimeout: 120000,
  breathInterval: 3000,
  walkEnabled: true,
  walkMinDelay: 20000,
  walkMaxDelay: 40000,
  jumpMinDelay: 20000,
  jumpMaxDelay: 40000,
};

const WALK_PATH = [1, 2, 3, 4, 3, 2, 1, 0, -1, -2, -3, -2, -1, 0];

const DRAG_MSGS = ["ᶠᵃⁿᵍ!..", "ᵏᵃⁱ~..", "ᵇᵘᶠᵃⁿᵍ~..", "ʷᵒ~..", "ⁿⁱᵘ~..", "ᵃᵃ~.."];

function getFrameLines(pack: MascotPack, frameName: string, thinkingIdx = 0): string[] {
  if (frameName === "thinking") {
    const thinkingFrames = pack.frames.thinkingFrames;
    if (thinkingFrames && thinkingFrames.length > 0) {
      return thinkingFrames[thinkingIdx % thinkingFrames.length] ?? thinkingFrames[0];
    }
  }
  const frames = pack.frames as unknown as Record<string, string[] | undefined>;
  return frames[frameName] ?? frames["default"] ?? [];
}

export function createAnimatedRenderer(pack: MascotPack): {
  element: () => JSX.Element;
  propElement: () => JSX.Element | null;
  getState: () => MascotState;
  setState: (s: MascotState) => void;
  toggleWalk: () => void;
  setDragging: (v: boolean) => void;
  showVersion: (version: string) => void;
  bounce: () => void;
  scatterIn: () => void;
  setProp: (prop: PropPack | null) => void;
  getProp: () => PropPack | null;
  setBusyTypingSuppressed: (v: boolean) => void;
  stopAllAnimTimers: () => void;
  destroy: () => void;
} {
  const anim = { ...DEFAULT_ANIM, ...pack.animations };
  const fg = pack.colors?.defaultFg || undefined;
  const effects = pack.effects;

  const [currentState, setCurrentState] = createSignal<MascotState>("idle");
  const [frameOverride, setFrameOverride] = createSignal<string | null>(null);
  const [thinkingFrameIdx, setThinkingFrameIdx] = createSignal(0);
  const [breathPhase, setBreathPhase] = createSignal(true);
  const [walkOffset, setWalkOffset] = createSignal(0);
  const [jumpOffset, setJumpOffset] = createSignal(0);
  const [walkEnabled, setWalkEnabled] = createSignal(anim.walkEnabled ?? true);
  const [dragging, setDraggingSignal] = createSignal(false);
  const [versionMsg, setVersionMsg] = createSignal<string | null>(null);
  const [dragMsg, setDragMsg] = createSignal<string | null>(null);
  const [zzz, setZzz] = createSignal<string | null>(null);
  const [scatter, setScatter] = createSignal<{ dx: number; dy: number }[] | null>(null);
  const [activeProp, setActiveProp] = createSignal<PropPack | null>(null);
  const [propFrameIdx, setPropFrameIdx] = createSignal(0);

  let propTimer: ReturnType<typeof setInterval> | null = null;
  let thinkingTimer: ReturnType<typeof setInterval> | null = null;
  let dragMsgTimer: ReturnType<typeof setInterval> | null = null;
  let zzzTimer: ReturnType<typeof setInterval> | null = null;
  let scatterTimer: ReturnType<typeof setInterval> | null = null;
  let bounceTimers: ReturnType<typeof setTimeout>[] = [];
  let versionTimer: ReturnType<typeof setTimeout> | null = null;

  const stopDragMsg = () => {
    if (dragMsgTimer) { clearInterval(dragMsgTimer); dragMsgTimer = null; }
    setDragMsg(null);
  };
  const stopBounce = () => {
    bounceTimers.forEach(t => { clearTimeout(t); });
    bounceTimers = [];
  };
  const stopVersion = () => {
    if (versionTimer) { clearTimeout(versionTimer); versionTimer = null; }
    setVersionMsg(null);
  };
  const stopScatter = () => {
    if (scatterTimer) { clearInterval(scatterTimer); scatterTimer = null; }
    setScatter(null);
  };
  const stopPropTimer = () => {
    if (propTimer) { clearInterval(propTimer); propTimer = null; }
  };

  const stopAllAnimations = () => {
    stopBounce();
    stopVersion();
    setJumpOffset(0);
  };

  let idleSleepTimeout: ReturnType<typeof setTimeout> | null = null;

  const resetIdleSleep = () => {
    if (idleSleepTimeout) clearTimeout(idleSleepTimeout);
    idleSleepTimeout = null;
    if (currentState() !== "idle") return;
    idleSleepTimeout = setTimeout(() => {
      if (currentState() === "idle") {
        setState("sleeping");
        stopWalk();
      }
    }, anim.idleTimeout);
  };

  resetIdleSleep();

  // ─── Built-in timers ───

  // 1. Blink
  const hasBlink = (pack.frames as unknown as Record<string, string[] | undefined>)["blink"] !== undefined;

  const blinkTimer = setInterval(() => {
    if (!mascotVisible()) return;
    if (currentState() !== "sleeping" && Math.random() < anim.blinkChance && hasBlink) {
      setFrameOverride("blink");
      setTimeout(() => setFrameOverride(null), 150);
    }
  }, anim.blinkInterval);

  // 2. Random expression
  const availableExpressions = Object.keys(pack.frames).filter((k) => {
    if (k === "default" || k === "blink" || k === "thinking" || k === "sleeping") return false;
    const frame = (pack.frames as Record<string, unknown>)[k];
    return Array.isArray(frame) && typeof frame[0] === "string";
  });

  const expressionTimer = setInterval(() => {
    if (!mascotVisible()) return;
    if (currentState() === "idle" && !frameOverride()) {
      const pick = availableExpressions[Math.floor(Math.random() * availableExpressions.length)];
      if (pick) {
        setFrameOverride(pick);
        setTimeout(() => setFrameOverride(null), 2000);
      }
    }
  }, anim.expressionInterval);

  // 3. Breathing
  const breathTimer = setInterval(() => {
    if (!mascotVisible()) return;
    if (currentState() === "idle") {
      setBreathPhase((v) => !v);
    }
  }, anim.breathInterval);

  // 4. Walk
  let walkStep = -1;
  let walkInterval: ReturnType<typeof setInterval> | null = null;
  let walkTimeout: ReturnType<typeof setTimeout> | null = null;

  const startWalk = () => {
    if (walkInterval || !walkEnabled()) return;
    walkStep = 0;
    walkInterval = setInterval(() => {
      if (!mascotVisible()) return;
      if (currentState() !== "idle") {
        stopWalk();
        return;
      }
      if (walkStep < WALK_PATH.length) {
        setWalkOffset(WALK_PATH[walkStep]);
        walkStep++;
      } else {
        if (walkInterval) clearInterval(walkInterval);
        walkInterval = null;
        walkStep = -1;
        setWalkOffset(0);
      }
    }, 400);
  };

  const stopWalk = () => {
    if (walkInterval) {
      clearInterval(walkInterval);
      walkInterval = null;
    }
    walkStep = -1;
    setWalkOffset(0);
  };

  function scheduleNextWalk() {
    if (!walkEnabled()) return setTimeout(() => {}, 60000);
    const delay = anim.walkMinDelay + Math.floor(Math.random() * (anim.walkMaxDelay - anim.walkMinDelay));
    return setTimeout(() => {
      if (currentState() === "idle" && !frameOverride() && walkStep === -1 && walkEnabled()) {
        startWalk();
      }
      if (currentState() !== "sleeping") {
        walkTimeout = scheduleNextWalk();
      }
    }, delay);
  }

  walkTimeout = scheduleNextWalk();

  // 5. Jump
  let jumpTimeout: ReturnType<typeof setTimeout> | null = null;
  function scheduleNextJump() {
    const delay = anim.jumpMinDelay + Math.floor(Math.random() * (anim.jumpMaxDelay - anim.jumpMinDelay));
    return setTimeout(() => {
      if (currentState() === "idle" && !frameOverride() && walkStep === -1) {
        setJumpOffset(-2);
        setTimeout(() => setJumpOffset(-1), 1500);
        setTimeout(() => {
          setJumpOffset(0);
        }, 2000);
      }
      if (currentState() !== "sleeping") {
        jumpTimeout = scheduleNextJump();
      }
    }, delay);
  }

  jumpTimeout = scheduleNextJump();

  // ─── Performance guardrail ───
  let perfSlowStreak = 0;
  const PERF_SLOW_MS = 100;
  const perfStart = Date.now();

  // 内存采样：每2秒记录heapUsed，卡死时日志有增长曲线
  let memLastLogged = 0;
  const memSampleTimer = setInterval(() => {
    if (!mascotVisible()) return;
    const mu = process.memoryUsage();
    const heapMB = Math.round(mu.heapUsed / 1024 / 1024);
    const delta = heapMB - memLastLogged;
    if (Math.abs(delta) >= 5 || (Date.now() - perfStart > 60000 && heapMB > 150)) {
      log("WARN", `mem sample: heap=${heapMB}MB delta=${delta >= 0 ? "+" : ""}${delta} rss=${Math.round(mu.rss / 1024 / 1024)}MB`);
      memLastLogged = heapMB;
    }
  }, 2000);

  const perfGuardTimer = setInterval(() => {
    if (!mascotVisible()) return;
    if (Date.now() - perfStart < 5000) return; // 5s warmup
    const t0 = Date.now();
    const frameName = frameOverride() ?? STATE_TO_FRAME[currentState()] ?? "default";
    const rawLines = getFrameLines(pack, frameName, thinkingFrameIdx());
    if (effects?.render) {
      effects.render(rawLines, {
        state: currentState(),
        frameName,
        breathPhase: breathPhase(),
        jumpOffset: jumpOffset(),
        dragging: dragging(),
      });
    }
    const elapsed = Date.now() - t0;
    if (elapsed > PERF_SLOW_MS) {
      perfSlowStreak++;
      if (perfSlowStreak === 3) {
        log("WARN", `perf degraded: render=${elapsed}ms`);
      }
    } else {
      perfSlowStreak = 0;
    }
  }, 1000);

  // ─── Cleanup ───
  // 单例设计：onCleanup不清持续timer，跨重挂载保持
  // 只清一次性效果timer + session级动画timer
  onCleanup(() => {
    stopDragMsg();
    stopBounce();
    stopVersion();
    stopScatter();
    stopPropTimer();
    stopWalk();
    if (thinkingTimer) { clearInterval(thinkingTimer); thinkingTimer = null; }
    if (zzzTimer) { clearInterval(zzzTimer); zzzTimer = null; }
    if (idleSleepTimeout) { clearTimeout(idleSleepTimeout); idleSleepTimeout = null; }
  });

  const destroy = () => {
    stopDragMsg();
    stopBounce();
    stopVersion();
    stopScatter();
    stopPropTimer();
    stopWalk();
    if (thinkingTimer) { clearInterval(thinkingTimer); thinkingTimer = null; }
    if (zzzTimer) { clearInterval(zzzTimer); zzzTimer = null; }
    if (idleSleepTimeout) { clearTimeout(idleSleepTimeout); idleSleepTimeout = null; }
    if (blinkTimer) clearInterval(blinkTimer);
    if (expressionTimer) clearInterval(expressionTimer);
    if (breathTimer) clearInterval(breathTimer);
    if (walkTimeout) clearTimeout(walkTimeout);
    if (jumpTimeout) clearTimeout(jumpTimeout);
    if (perfGuardTimer) clearInterval(perfGuardTimer);
    if (memSampleTimer) clearInterval(memSampleTimer);
  };

  // ─── Render ───
  const element = () => {
    breathPhase();
    walkOffset();
    jumpOffset();
    frameOverride();
    currentState();
    dragging();
    dragMsg();
    zzz();
    scatter();
    versionMsg();
    activeProp();
    thinkingFrameIdx();

    const frameName = frameOverride() ?? STATE_TO_FRAME[currentState()] ?? "default";
    const rawLines = getFrameLines(pack, frameName, thinkingFrameIdx());
    const offset = walkOffset();

    const width = rawLines[0]?.length ?? 10;
    const blank = " ".repeat(width);

    let lines: string[] = rawLines.map((line, i) => {
      if (!breathPhase()) {
        if (i === 0) return blank;
        return rawLines[i - 1];
      }
      return line;
    });

    if (effects?.render) {
      const renderCtx: EffectRenderCtx = {
        state: currentState(),
        frameName,
        breathPhase: breathPhase(),
        jumpOffset: jumpOffset(),
        dragging: dragging(),
      };
      lines = effects.render(lines, renderCtx);
    }

    const top = jumpOffset();
    const left = offset > 0 ? offset : 0;
    const dm = dragMsg();
    const sc = scatter();

    return (
      <box flexDirection="column" alignItems="flex-start" left={left} top={top}>
        {dm ? <box position="absolute" top={-1} left={0}><text selectable={false} fg={fg}>{dm}</text></box> : null}
        {zzz() ? <box position="absolute" top={-1} left={0}><text selectable={false} fg={fg}>{zzz()}</text></box> : null}
        {versionMsg() ? <box position="absolute" top={-1} left={0}><text selectable={false} fg={fg}>{versionMsg()}</text></box> : null}
        {lines.map((line: string, i: number) => (
          <text selectable={false} fg={fg} left={sc?.[i]?.dx ?? 0} top={sc?.[i]?.dy ?? 0}>{line}</text>
        ))}
      </box>
    );
  };

  const propElement = () => {
    activeProp();
    propFrameIdx();
    const prop = activeProp();
    if (!prop) return null;

    const propFramesRaw = Array.isArray(prop.frames[0])
      ? (prop.frames as string[][])
      : [prop.frames as string[]];
    const propLines = propFramesRaw[propFrameIdx() % propFramesRaw.length] ?? propFramesRaw[0];

    return (
      <box flexDirection="column" alignItems="flex-start">
        {propLines.map((line: string) => (
          <text selectable={false} fg={fg}>{line}</text>
        ))}
      </box>
    );
  };

  // ─── State control ───
  // busy 状态默认自动出现手持笔记本（除非被显式抑制）
  let typingSuppressed = false;
  const getTypingProp = () => getBuiltinProp("typing-laptop") ?? null;

  const setState = (s: MascotState) => {
    setCurrentState(s);
    setBreathPhase(true);
    resetIdleSleep();

    if (s === "busy") {
      if (!activeProp() && !typingSuppressed) {
        const tp = getTypingProp();
        if (tp) applyProp(tp);
      }
    } else if (activeProp()?.name === "typing-laptop") {
      applyProp(null);
    }

    if (s !== "idle") {
      stopWalk();
    } else if (walkEnabled()) {
      scheduleNextWalk();
      scheduleNextJump();
    }

    if (s === "thinking") {
      setThinkingFrameIdx(0);
      if (!thinkingTimer) {
        const thinkingFrames = pack.frames.thinkingFrames;
        if (thinkingFrames && thinkingFrames.length > 0) {
          thinkingTimer = setInterval(() => {
            if (!mascotVisible()) return;
            setThinkingFrameIdx((idx) => (idx + 1) % thinkingFrames.length);
          }, 400);
        }
      }
    } else if (thinkingTimer) {
      clearInterval(thinkingTimer);
      thinkingTimer = null;
      setThinkingFrameIdx(0);
    }

    if (s === "thinking" || s === "busy") {
      setZzz(null);
    }

    if (s === "sleeping") {
      let phase = 1;
      setZzz("zᶻ...");
      zzzTimer = setInterval(() => {
        phase = (phase % 3) + 1;
        setZzz("z" + "ᶻ".repeat(phase) + "...");
      }, 1500);
    } else {
      if (zzzTimer) { clearInterval(zzzTimer); zzzTimer = null; }
      setZzz(null);
    }
  };

  const toggleWalk = () => {
    const next = !walkEnabled();
    setWalkEnabled(next);
    if (!next) {
      stopWalk();
    } else if (currentState() === "idle") {
      scheduleNextWalk();
    }
  };

  const setDragging = (v: boolean) => {
    setDraggingSignal(v);
    if (v) {
      if (currentState() === "sleeping") {
        setState("idle");
      }
      setJumpOffset(-1);
      stopDragMsg();
      setDragMsg(DRAG_MSGS[Math.floor(Math.random() * DRAG_MSGS.length)]);
      dragMsgTimer = setInterval(() => {
        setDragMsg(DRAG_MSGS[Math.floor(Math.random() * DRAG_MSGS.length)]);
      }, 800);
    } else {
      setJumpOffset(0);
      stopDragMsg();
    }
  };

  const bounce = () => {
    stopBounce();
    if (currentState() === "sleeping") setState("idle");
    setJumpOffset(-3);
    bounceTimers.push(setTimeout(() => setJumpOffset(-2), 150));
    bounceTimers.push(setTimeout(() => setJumpOffset(-1), 300));
    bounceTimers.push(setTimeout(() => {
      setJumpOffset(0);
      bounceTimers = [];
    }, 450));
  };

  const showVersion = (version: string) => {
    stopVersion();
    setVersionMsg(`ᵛ${toSuperscript(version)}`);
    versionTimer = setTimeout(() => { setVersionMsg(null); versionTimer = null; }, 5000);
  };

  const scatterIn = () => {
    stopScatter();
    const lineCount = getFrameLines(pack, "default").length;
    const offsets = Array.from({ length: lineCount }, () => ({
      dx: Math.floor((Math.random() - 0.5) * 30),
      dy: Math.floor((Math.random() - 0.5) * 12),
    }));
    setScatter(offsets);

    let ticks = 0;
    const MAX_TICKS = 15;
    scatterTimer = setInterval(() => {
      ticks++;
      if (ticks >= MAX_TICKS) {
        setScatter(offsets.map(() => ({ dx: 0, dy: 0 })));
        stopScatter();
        return;
      }
      const t = ticks / MAX_TICKS;
      setScatter(offsets.map(o => ({
        dx: Math.round(o.dx * (1 - t)),
        dy: Math.round(o.dy * (1 - t)),
      })));
    }, 80);
  };

  const applyProp = (prop: PropPack | null) => {
    log("DEBUG", `setProp name=${prop?.name ?? 'null'} packName=${pack.name}`);
    setActiveProp(prop);
    setPropFrameIdx(0);
    if (prop) {
      stopPropTimer();
      if (Array.isArray(prop.frames[0]) && prop.frameInterval) {
        const totalFrames = (prop.frames as string[][]).length;
        propTimer = setInterval(() => {
          setPropFrameIdx((idx) => (idx + 1) % totalFrames);
        }, prop.frameInterval);
      }
    } else {
      stopPropTimer();
    }
  };

  const setProp = (prop: PropPack | null) => {
    if (prop === null && currentState() === "busy" && !typingSuppressed) {
      const tp = getTypingProp();
      if (tp) {
        applyProp(tp);
        return;
      }
    }
    applyProp(prop);
  };

  const setBusyTypingSuppressed = (v: boolean) => {
    typingSuppressed = v;
    if (v) {
      if (activeProp()?.name === "typing-laptop") applyProp(null);
    } else if (currentState() === "busy" && !activeProp()) {
      const tp = getTypingProp();
      if (tp) applyProp(tp);
    }
  };

  const getProp = () => activeProp();

  return {
    element,
    propElement,
    getState: currentState,
    setState,
    toggleWalk,
    setDragging,
    showVersion,
    bounce,
    scatterIn,
    setProp,
    getProp,
    setBusyTypingSuppressed,
    stopAllAnimTimers: stopAllAnimations,
    destroy,
  };
}
