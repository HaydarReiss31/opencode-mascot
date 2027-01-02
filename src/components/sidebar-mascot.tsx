/** @jsxImportSource @opentui/solid */

import { createSignal, createEffect, onCleanup, Show, For } from "solid-js";
import type { JSX } from "@opentui/solid";
import type { Plugin } from "@opencode/plugin/tui";
import type { MascotPack } from "../core/types";
import { createAnimatedRenderer } from "../core/ascii-renderer";
import { onVersion } from "../core/celebration-bus";
import { getProp } from "../core/prop-loader";
import { laptopGlyphForTool } from "../builtins/props/typing-laptop";
import { log } from "../core/logger";
import { mascotVisible, globalCurrentName, setGlobalCurrentName } from "../core/mascot-state";
import {
  MiniMascot,
  miniSessionAge,
  addMiniSession,
  removeMiniSession,
  clearMiniSessions,
  getMiniSessions,
} from "./mini-mascot";

interface SidebarMascotProps {
  mascots: Record<string, MascotPack>;
  initialMascot?: string;
  sessionID?: string;
  api: {
    data: Plugin.Context["data"];
    renderer: {
      clearSelection?: () => void;
    };
  };
}

const MASCOT_WIDTH = 10;
const PEEK = 2;
const PEEK_INTERVAL = 1200;
const EDGE_THRESHOLD = 3;

type Renderer = ReturnType<typeof createAnimatedRenderer>;

let singletonRenderers: Record<string, Renderer> | null = null;
let singletonListener = false;
let singletonUnsubs: (() => void)[] = [];
let singletonPollTimer: ReturnType<typeof setInterval> | null = null;
let singletonData: Plugin.Context["data"] | null = null;

let activeSessionId: string | null = null;
let sessionBusy = false;
const childSessionIds = new Set<string>();
const toolNames = new Map<string, string>();
const pendingPermissions = new Set<string>();
let pendingPermissionSession: string | null = null;

const clearPendingPermissions = () => {
  pendingPermissions.clear();
  pendingPermissionSession = null;
};

const hasPendingPermission = (sessionId: string | null): boolean =>
  sessionId !== null && pendingPermissionSession === sessionId && pendingPermissions.size > 0;

const [globalPosX, setGlobalPosX] = createSignal(20);
const [globalPosY, setGlobalPosY] = createSignal(2);
const [globalZBoost, setGlobalZBoost] = createSignal(false);

const activeRenderer = (): Renderer | undefined =>
  singletonRenderers?.[globalCurrentName()];

const ensureTypingLaptop = (r: Renderer) => {
  const laptop = getProp("typing-laptop");
  if (laptop && r.getProp()?.name !== "typing-laptop") {
    r.setProp(laptop);
  }
};

// Session busy -> mascot immediately opens the laptop and starts typing.
const enterBusyState = () => {
  const wasBusy = sessionBusy;
  sessionBusy = true;
  const r = activeRenderer();
  if (!r) return;
  if (hasPendingPermission(activeSessionId)) {
    if (r.getState() !== "waiting") r.setState("waiting");
    return;
  }
  r.setBusyTypingSuppressed(false);
  if (!wasBusy || r.getState() !== "busy") r.setState("busy");
  ensureTypingLaptop(r);
};

const enterWaitingState = () => {
  const r = activeRenderer();
  if (!r) return;
  if (r.getState() !== "waiting") r.setState("waiting");
};

const enterIdleState = (celebrate = false) => {
  sessionBusy = false;
  clearPendingPermissions();
  toolNames.clear();
  const r = activeRenderer();
  if (!r) return;
  r.setLaptopTool(null);
  if (celebrate) {
    r.setBusyTypingSuppressed(false);
    r.setProp(null);
    r.setState("happy");
    setTimeout(() => {
      const rr = activeRenderer();
      if (rr && rr.getState() === "happy") rr.setState("idle");
    }, 3000);
    return;
  }
  const wasHappy = r.getState() === "happy";
  if (!wasHappy) r.setState("idle");
  r.setBusyTypingSuppressed(false);
  r.setProp(null);
};

const isChildSessionOfActive = (sessionId: string | null): boolean => {
  if (!sessionId || !activeSessionId || sessionId === activeSessionId) return false;
  if (childSessionIds.has(sessionId)) return true;
  if (!singletonData) return false;
  try {
    const family = singletonData.session.family(activeSessionId);
    if (family && family.includes(sessionId)) return true;
    const info = singletonData.session.get(sessionId);
    if (info?.parentID && (info.parentID === activeSessionId || childSessionIds.has(info.parentID))) return true;
  } catch {}
  return false;
};

const handleSessionLifecycle = (
  sessionId: string | null,
  statusType: "busy" | "retry" | "idle",
  celebrate = false,
) => {
  log("DEBUG", `session.status: sessionId=${sessionId} statusType=${statusType}`);
  if (sessionId !== null && activeSessionId !== null && sessionId !== activeSessionId) {
    if (isChildSessionOfActive(sessionId)) {
      // Subagent / child session: show or hide the small companion mascot.
      if (statusType === "busy" || statusType === "retry") addMiniSession(sessionId);
      else removeMiniSession(sessionId);
    }
    return;
  }
  if (sessionId !== null && activeSessionId === null) activeSessionId = sessionId;

  if (statusType === "busy" || statusType === "retry") {
    enterBusyState();
  } else {
    enterIdleState(celebrate);
  }
};

export const resetSingletonRenderers = () => {
  if (singletonPollTimer) {
    clearInterval(singletonPollTimer);
    singletonPollTimer = null;
  }
  if (singletonRenderers) {
    for (const name in singletonRenderers) {
      try { singletonRenderers[name].destroy(); } catch {}
    }
    singletonRenderers = null;
  }
  for (const unsub of singletonUnsubs) {
    try { unsub(); } catch {}
  }
  singletonUnsubs = [];
  singletonListener = false;
  singletonData = null;
  activeSessionId = null;
  sessionBusy = false;
  childSessionIds.clear();
  toolNames.clear();
  clearPendingPermissions();
  clearMiniSessions();
};

export const toggleMascotWalk = (): boolean => {
  const r = activeRenderer();
  if (!r) return false;
  r.toggleWalk();
  return true;
};

export const stopMascotEffects = () => {
  const r = activeRenderer();
  if (r) {
    r.setBusyTypingSuppressed(false);
    r.setProp(null);
    r.stopAllAnimTimers();
  }
};

export const resumeBusyState = () => {
  if (!sessionBusy) return;
  const r = activeRenderer();
  if (!r) return;
  if (hasPendingPermission(activeSessionId)) {
    r.setState("waiting");
    return;
  }
  r.setBusyTypingSuppressed(false);
  r.setState("busy");
  ensureTypingLaptop(r);
};

export function SidebarMascot(props: SidebarMascotProps): JSX.Element {
  const _cols = (typeof process !== "undefined" && process.stdout?.columns) || 0;
  log("DEBUG", `SidebarMascot mount cols=${_cols}`);
  const names = Object.keys(props.mascots);
  const initialName =
    props.initialMascot && props.mascots[props.initialMascot]
      ? props.initialMascot
      : names[0];

  if (!singletonRenderers) {
    singletonRenderers = {};
    for (const [name, pack] of Object.entries(props.mascots)) {
      singletonRenderers[name] = createAnimatedRenderer(pack);
    }
    setGlobalCurrentName(initialName);
  }
  const renderers = singletonRenderers;

  const currentName = globalCurrentName;
  const posX = globalPosX;
  const setPosX = setGlobalPosX;
  const posY = globalPosY;
  const setPosY = setGlobalPosY;

  const [containerWidth, setContainerWidth] = createSignal(0);

  let dragStartX = 0;
  let dragStartY = 0;
  let dragAnchorX = 0;
  let dragAnchorY = 0;
  let lastClickTime = 0;
  let isDragging = false;
  let hideSide: "left" | "right" | null = null;
  let peekTimer: ReturnType<typeof setInterval> | null = null;
  let returnTimer: ReturnType<typeof setInterval> | null = null;

  const stopPeek = () => {
    if (peekTimer) { clearInterval(peekTimer); peekTimer = null; }
  };
  const stopReturn = () => {
    if (returnTimer) { clearInterval(returnTimer); returnTimer = null; }
  };

  onCleanup(() => {
    log("DEBUG", "SidebarMascot onCleanup");
    stopPeek();
    stopReturn();
  });

  // Whenever the visible session changes (or the sidebar remounts), sync with
  // the real session status from OpenCode's data store.
  createEffect(() => {
    const sid = props.sessionID;
    if (!sid) return;
    if (activeSessionId !== sid) {
      if (activeSessionId !== null) {
        childSessionIds.clear();
        clearMiniSessions();
        clearPendingPermissions();
        toolNames.clear();
        activeRenderer()?.setLaptopTool(null);
      }
      activeSessionId = sid;
    }
    let status: "idle" | "running" = "idle";
    try {
      status = props.api.data.session.status(sid);
    } catch {}
    if (status === "running") {
      enterBusyState();
    } else if (sessionBusy) {
      enterIdleState(false);
    }
  });

  const reactToPoke = () => {
    const r = renderers[currentName()];
    if (!r) return;
    r.bounce();
    if (r.getState() === "idle") {
      r.setState("happy");
      setTimeout(() => {
        if (r.getState() === "happy") r.setState("idle");
      }, 1400);
    }
  };

  const getCw = () => containerWidth() || 30;

  const clampX = (rawX: number): number => {
    const cw = getCw();
    return Math.max(-(MASCOT_WIDTH - PEEK), Math.min(rawX, cw - PEEK));
  };

  const clampY = (rawY: number): number => {
    return Math.max(0, rawY);
  };

  const checkEdge = () => {
    const cw = getCw();
    const x = posX();
    if (x <= -(MASCOT_WIDTH - PEEK) + EDGE_THRESHOLD) {
      hideSide = "left";
      startPeek();
    } else if (x >= cw - PEEK - EDGE_THRESHOLD) {
      hideSide = "right";
      startPeek();
    }
  };

  const startPeek = () => {
    stopPeek();
    let phase = false;
    peekTimer = setInterval(() => {
      phase = !phase;
      const stretch = phase ? PEEK : 0;
      const cw = getCw();
      if (hideSide === "left") {
        setPosX(-(MASCOT_WIDTH - PEEK) + stretch);
      } else if (hideSide === "right") {
        setPosX(cw - PEEK - stretch);
      }
    }, PEEK_INTERVAL);
  };

  const returnToView = () => {
    if (!hideSide) return;
    stopPeek();
    stopReturn();
    const cw = getCw();
    const cur = posX();
    const targetX = hideSide === "left" ? 0 : Math.max(0, cw - MASCOT_WIDTH);
    const step = targetX > cur ? 1 : -1;

    returnTimer = setInterval(() => {
      const now = posX();
      if (Math.abs(now - targetX) <= 1) {
        setPosX(targetX);
        stopReturn();
        hideSide = null;
        const r = renderers[currentName()];
        if (r.getState() === "idle") {
          r.bounce();
        }
        return;
      }
      setPosX(now + step);
    }, 16);
  };

  if (!singletonListener) {
    singletonListener = true;
    singletonData = props.api.data;

    // Safety net: even if an event is missed (hot reload, race at session
    // switch, etc.) keep the phase/laptop state in sync with OpenCode.
    if (!singletonPollTimer) {
      singletonPollTimer = setInterval(() => {
        if (!activeSessionId || !singletonData) return;
        let status: "idle" | "running" = "idle";
        try {
          status = singletonData.session.status(activeSessionId);
        } catch {
          return;
        }
        if (status === "running") {
          if (!sessionBusy) enterBusyState();
        } else if (sessionBusy) {
          enterIdleState(false);
        }
        // keep companion mini mascots in sync with child session statuses
        try {
          const family = singletonData.session.family(activeSessionId) ?? [];
          for (const id of family) {
            if (id === activeSessionId) continue;
            if (singletonData.session.status(id) === "running") addMiniSession(id);
          }
          for (const id of getMiniSessions()) {
            if (singletonData.session.status(id) !== "running" && miniSessionAge(id) > 1500) {
              removeMiniSession(id);
            }
          }
        } catch {}
      }, 500);
    }

    singletonUnsubs.push(props.api.data.on("session.created", (event) => {
      const sessionId = event.data.sessionID ?? null;
      const parentID = event.data.parentID ?? null;
      if (sessionId && parentID) {
        if (parentID === activeSessionId || childSessionIds.has(parentID) || isChildSessionOfActive(parentID)) {
          childSessionIds.add(sessionId);
        }
      }
    }));

    singletonUnsubs.push(props.api.data.on("session.deleted", (event) => {
      const sessionId = event.data.sessionID ?? null;
      if (sessionId) {
        childSessionIds.delete(sessionId);
        removeMiniSession(sessionId);
      }
    }));

    singletonUnsubs.push(props.api.data.on("session.status", (event) => {
      const status = event.data.status;
      const statusType = status.type === "idle" ? "idle" : status.type === "retry" ? "retry" : "busy";
      handleSessionLifecycle(event.data.sessionID ?? null, statusType);
    }));

    singletonUnsubs.push(props.api.data.on("session.execution.started", (event) => {
      handleSessionLifecycle(event.data.sessionID ?? null, "busy");
    }));

    singletonUnsubs.push(props.api.data.on("session.retry.scheduled", (event) => {
      handleSessionLifecycle(event.data.sessionID ?? null, "retry");
    }));

    singletonUnsubs.push(props.api.data.on("session.execution.succeeded", (event) => {
      handleSessionLifecycle(event.data.sessionID ?? null, "idle", true);
    }));

    singletonUnsubs.push(props.api.data.on("session.execution.failed", (event) => {
      handleSessionLifecycle(event.data.sessionID ?? null, "idle", false);
    }));

    singletonUnsubs.push(props.api.data.on("session.execution.interrupted", (event) => {
      handleSessionLifecycle(event.data.sessionID ?? null, "idle", false);
    }));

    singletonUnsubs.push(props.api.data.on("session.tool.input.started", (event) => {
      const sessionId = event.data.sessionID ?? null;
      if (!sessionId || sessionId !== activeSessionId) return;
      toolNames.set(event.data.id, event.data.name);
      activeRenderer()?.setLaptopTool(laptopGlyphForTool(event.data.name));
    }));

    singletonUnsubs.push(props.api.data.on("session.tool.called", (event) => {
      const sessionId = event.data.sessionID ?? null;
      if (!sessionId || sessionId !== activeSessionId) return;
      const name = toolNames.get(event.data.id);
      if (name) activeRenderer()?.setLaptopTool(laptopGlyphForTool(name));
    }));

    singletonUnsubs.push(props.api.data.on("session.tool.success", (event) => {
      toolNames.delete(event.data.id);
    }));

    singletonUnsubs.push(props.api.data.on("session.tool.failed", (event) => {
      toolNames.delete(event.data.id);
    }));

    singletonUnsubs.push(props.api.data.on("permission.asked", (event) => {
      const sessionId = event.data.sessionID ?? null;
      const requestId = event.data.id;
      if (!sessionId || !requestId || sessionId !== activeSessionId) return;
      if (pendingPermissionSession !== sessionId) {
        pendingPermissions.clear();
        pendingPermissionSession = sessionId;
      }
      pendingPermissions.add(requestId);
      enterWaitingState();
    }));

    singletonUnsubs.push(props.api.data.on("permission.replied", (event) => {
      const sessionId = event.data.sessionID ?? null;
      const requestId = event.data.requestID;
      if (!sessionId || pendingPermissionSession !== sessionId) return;
      pendingPermissions.delete(requestId);
      if (pendingPermissions.size > 0) return;
      clearPendingPermissions();
      if (sessionId === activeSessionId) {
        if (sessionBusy) enterBusyState();
        else activeRenderer()?.setState("idle");
      }
    }));

    singletonUnsubs.push(onVersion((version) => {
      setGlobalZBoost(true);
      singletonRenderers?.[globalCurrentName()]?.showVersion(version);
      setTimeout(() => setGlobalZBoost(false), 3500);
    }));

    renderers[globalCurrentName()].scatterIn();
  }

  const handleMouseDown = (e: any) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    props.api.renderer?.clearSelection?.();
    if (hideSide) { returnToView(); return; }
    if (e?.button === 2) {
      dragStartX = e.x;
      dragStartY = e.y;
      dragAnchorX = posX();
      dragAnchorY = posY();
      isDragging = true;
      renderers[currentName()].setDragging(true);
      return;
    }
    if (e?.button === 0 || e?.button === undefined) {
      const now = Date.now();
      if (now - lastClickTime < 300) {
        reactToPoke();
        lastClickTime = 0;
        return;
      }
      lastClickTime = now;
    }
  };
  const handleMouseDrag = (e: any) => {
    if (isDragging) {
      e?.preventDefault?.();
      e?.stopPropagation?.();
      setPosX(clampX(dragAnchorX + (e.x - dragStartX)));
      setPosY(clampY(dragAnchorY + (e.y - dragStartY)));
    }
  };
  const handleMouseUp = (e: any) => {
    if (!isDragging) return;
    e?.preventDefault?.();
    e?.stopPropagation?.();
    isDragging = false;
    renderers[currentName()].setDragging(false);
    checkEdge();
  };

  const miniPos = (idx: number, total: number) => {
    const cw = getCw();
    const gap = 8;
    const y = posY() + 1;
    const rightStart = posX() + 13;
    if (rightStart + total * gap <= cw + 1) {
      return { x: rightStart + idx * gap, y };
    }
    const leftStart = posX() - total * gap - 1;
    if (leftStart >= 0) {
      return { x: leftStart + idx * gap, y };
    }
    const maxX = Math.max(0, cw - 7);
    const fallbackX = Math.min(maxX, Math.max(0, posX() + 13 + idx * gap));
    return { x: fallbackX, y: posY() + 6 };
  };

  return (
    <Show when={mascotVisible()} fallback={<></>}>
      <>
        <For each={getMiniSessions()}>
          {(_sid, idx) => {
            const total = () => getMiniSessions().length;
            return (
              <MiniMascot
                x={miniPos(idx(), total()).x}
                y={miniPos(idx(), total()).y}
                zIndex={globalZBoost() ? 9998 : 100}
              />
            );
          }}
        </For>
        {renderers[currentName()]?.propElement() ? (
          <box
            position="absolute"
            left={posX()}
            top={posY() + 3}
            zIndex={globalZBoost() ? 10000 : 105}
            onMouseDown={handleMouseDown}
            onMouseDrag={handleMouseDrag}
            onMouseUp={handleMouseUp}
            onMouseDragEnd={handleMouseUp}
          >
            {renderers[currentName()].propElement()}
          </box>
        ) : null}
        <box
          position="absolute"
          left={posX()}
          top={posY()}
          alignItems="center"
          zIndex={globalZBoost() ? 9999 : 100}
          flexDirection="column"
          ref={(node: any) => {
            if (node) {
              setContainerWidth(node.width || 0);
              if (node.onSizeChange !== undefined) {
                node.onSizeChange = () => {
                  setContainerWidth(node.width || 0);
                };
              }
            }
          }}
          onMouseDown={handleMouseDown}
          onMouseDrag={handleMouseDrag}
          onMouseUp={handleMouseUp}
          onMouseDragEnd={handleMouseUp}
        >
          {renderers[currentName()]?.element() ?? null}
        </box>
      </>
    </Show>
  );
}
