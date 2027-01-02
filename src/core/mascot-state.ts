import { createSignal } from "solid-js";

const [mascotVisible, setMascotVisible] = createSignal(true);

// 当前形象名 — 按此信号路由 frames
const [globalCurrentName, setGlobalCurrentName] = createSignal<string>("mochi");

// forceSidebarRebuild 自增 → sidebar_content 重挂 → 渲染层 renderers[currentName()] 读新值
const [forceSidebarRebuild, setForceSidebarRebuild] = createSignal(0);

export {
  mascotVisible,
  setMascotVisible,
  globalCurrentName,
  setGlobalCurrentName,
  forceSidebarRebuild,
  setForceSidebarRebuild,
};
