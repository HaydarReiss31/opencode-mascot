/** @jsxImportSource @opentui/solid */

import { createSignal } from "solid-js";
import type { JSX } from "@opentui/solid";
import type { MascotPack } from "../core/types";
import { createAnimatedRenderer } from "../core/ascii-renderer";
import { onCelebrate, onVersion, onScatter } from "../core/celebration-bus";
import { getProp } from "../core/prop-loader";

interface HomeMascotProps {
  mascots: Record<string, MascotPack>;
  api: {
    renderer: {
      clearSelection?: () => void;
    };
  };
}

let homeSingletonRenderers: Record<string, ReturnType<typeof createAnimatedRenderer>> | null = null;
let homeStartupTriggered = false;
let homeListenersBound = false;
let homeUnsubs: (() => void)[] = [];
const [homeCurX, setHomeCurX] = createSignal(0);
const [homeCurY, setHomeCurY] = createSignal(7);
const [homeZBoost, setHomeZBoost] = createSignal(false);
const [homeCurrentName, setHomeCurrentName] = createSignal<string>("");

let homeSavedX = 0;
let homeSavedY = 7;
export const hideHomeMascotPosition = () => {
  homeSavedX = homeCurX();
  homeSavedY = homeCurY();
  setHomeCurX(-1000);
  setHomeCurY(-1000);
};
export const showHomeMascotPosition = () => {
  setHomeCurX(homeSavedX);
  setHomeCurY(homeSavedY);
};
export const resetHomeMascot = () => {
  if (homeSingletonRenderers) {
    for (const name in homeSingletonRenderers) {
      try { homeSingletonRenderers[name].destroy(); } catch {}
    }
    homeSingletonRenderers = null;
  }
  for (const unsub of homeUnsubs) {
    try { unsub(); } catch {}
  }
  homeUnsubs = [];
  homeListenersBound = false;
  homeStartupTriggered = false;
};

export function HomeMascot(props: HomeMascotProps): JSX.Element {
  const names = Object.keys(props.mascots);
  const initialName = names[0];

  const cw = (typeof process !== "undefined" && process.stdout?.columns) || 80;

  if (!homeCurrentName()) {
    setHomeCurrentName(initialName);
  }
  const currentName = homeCurrentName;
  const zBoost = homeZBoost;
  const setZBoost = setHomeZBoost;
  const curX = homeCurX;
  const setCurX = setHomeCurX;
  const curY = homeCurY;
  const setCurY = setHomeCurY;
  if (!homeStartupTriggered) {
    setCurX(Math.floor(cw / 2) - 5);
  }
  let dragStartX = 0;
  let dragStartY = 0;
  let dragAnchorX = 0;
  let dragAnchorY = 0;
  let lastClickTime = 0;
  let isDragging = false;

  if (!homeSingletonRenderers) {
    homeSingletonRenderers = {};
    for (const [name, pack] of Object.entries(props.mascots)) {
      homeSingletonRenderers[name] = createAnimatedRenderer(pack);
    }
  }
  const renderers = homeSingletonRenderers;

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

  if (!homeListenersBound) {
    homeListenersBound = true;
    homeUnsubs.push(onCelebrate((newVersion) => {
      setZBoost(true);
      homeSingletonRenderers?.[currentName()]?.celebrateUpdate(newVersion);
      setTimeout(() => setZBoost(false), 2000);
    }));

    homeUnsubs.push(onVersion((version) => {
      setZBoost(true);
      homeSingletonRenderers?.[currentName()]?.showVersion(version);
      setTimeout(() => setZBoost(false), 3500);
    }));

    homeUnsubs.push(onScatter(() => {
    }));
  }

  if (!homeStartupTriggered) {
    homeStartupTriggered = true;
    renderers[currentName()].setCharacterHidden(true);
    renderers[currentName()].setProp(getProp("box") ?? null);

    const finalY = curY();
    const finalX = curX();
    const fallStartY = finalY - 15;
    const fallDuration = 500;
    const fallStartTime = Date.now();
    setCurY(fallStartY);

    const fallInterval = setInterval(() => {
      const elapsed = Date.now() - fallStartTime;
      const t = Math.min(elapsed / fallDuration, 1);
      const eased = t * t;
      setCurY(Math.round(fallStartY + (finalY - fallStartY) * eased));
      if (t >= 1) {
        clearInterval(fallInterval);
        setCurY(finalY);

        setTimeout(() => {
          const shakeSeq = [1, -1, 1, -1, 0];
          let shakeIdx = 0;
          const shakeInterval = setInterval(() => {
            if (shakeIdx >= shakeSeq.length) {
              clearInterval(shakeInterval);
              setCurX(finalX);
              return;
            }
            setCurX(finalX + shakeSeq[shakeIdx]);
            shakeIdx++;
          }, 60);
        }, 2000);
      }
    }, 16);

    setTimeout(() => {
      renderers[currentName()].setProp(null);
      renderers[currentName()].setCharacterHidden(false);
      const dropStart = curY();
      const dropEnd = 10;
      const dropDuration = 300;
      const dropStartTime = Date.now();
      const dropInterval = setInterval(() => {
        const elapsed = Date.now() - dropStartTime;
        const t = Math.min(elapsed / dropDuration, 1);
        const eased = t * t;
        setCurY(Math.round(dropStart + (dropEnd - dropStart) * eased));
        if (t >= 1) {
          clearInterval(dropInterval);
          setCurY(dropEnd);
        }
      }, 16);
    }, 6000);
  }

  const stopDrag = () => {
    isDragging = false;
    renderers[currentName()].setDragging(false);
  };

  const handleMouseDown = (e: any) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    props.api.renderer?.clearSelection?.();
    if (e?.button === 2) {
      dragStartX = e.x;
      dragStartY = e.y;
      dragAnchorX = curX();
      dragAnchorY = curY();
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
      setCurX(dragAnchorX + (e.x - dragStartX));
      setCurY(dragAnchorY + (e.y - dragStartY));
    }
  };
  const handleMouseUp = (e: any) => {
    if (!isDragging) return;
    e?.preventDefault?.();
    e?.stopPropagation?.();
    stopDrag();
  };

  return (
    <>
      {renderers[currentName()]?.propElement() ? (
        <box
          position="absolute"
          left={renderers[currentName()].getPropPosition() === "front" ? curX() - 4 : curX()}
          top={renderers[currentName()].getPropPosition() === "front" ? curY() - 5 : curY()}
          zIndex={zBoost() ? 9998 : 50}
          onMouseDown={handleMouseDown}
          onMouseDrag={handleMouseDrag}
          onMouseUp={handleMouseUp}
          onMouseDragEnd={handleMouseUp}
        >
          {renderers[currentName()].propElement()}
        </box>
      ) : null}
      {renderers[currentName()]?.element() ? (
        <box
          position="absolute"
          left={curX()}
          top={curY()}
          zIndex={zBoost() ? 9999 : 100}
          onMouseDown={handleMouseDown}
          onMouseDrag={handleMouseDrag}
          onMouseUp={handleMouseUp}
          onMouseDragEnd={handleMouseUp}
        >
          {renderers[currentName()].element()}
        </box>
      ) : null}
    </>
  );
}
