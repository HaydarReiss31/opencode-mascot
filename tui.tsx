/** @jsxImportSource @opentui/solid */
import { Plugin } from "@opencode/plugin/tui"
import { readFileSync } from "node:fs"
import { join, dirname } from "node:path"
import { fileURLToPath } from "node:url"
import { Show } from "solid-js"
import { loadAllMascots } from "./src/core/mascot-loader"
import {
  SidebarMascot,
  stopPhaseMachine,
  restoreMascotPosition,
  resetLastBusySessionId,
  triggerEasterIfBusy,
  resumeBusyState,
  resetSingletonRenderers,
  switchMascot,
  toggleMascotWalk,
} from "./src/components/sidebar-mascot"
import {
  HomeMascot,
  hideHomeMascotPosition,
  showHomeMascotPosition,
  resetHomeMascot,
} from "./src/components/home-mascot"
import { emitVersion, emitScatter } from "./src/core/celebration-bus"
import {
  mascotVisible,
  setMascotVisible,
  phaseMachineOn,
  setPhaseMachineOn,
  forceSidebarRebuild,
  setForceSidebarRebuild,
  isSubagentActive,
} from "./src/core/mascot-state"
import { log } from "./src/core/logger"

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

let pluginVersion = "unknown"
try {
  const pkg = JSON.parse(readFileSync(join(__dirname, "package.json"), "utf-8"))
  if (pkg?.version && typeof pkg.version === "string") {
    pluginVersion = pkg.version
  }
} catch {}

export default Plugin.define({
  id: "@mingxy/opencode-mascot",
  setup(context) {
    const mascots = loadAllMascots()
    log("INFO", `opencode-mascot v${pluginVersion} setup (OpenCode v2 TUI)`)

    const unsubSidebar = context.ui.slot({
      append: "sidebar.content",
      render: (slotProps) => (
        <Show when={mascotVisible() && !isSubagentActive()}>
          <Show when={forceSidebarRebuild() + 1} keyed>
            {(_) => (
              <SidebarMascot
                mascots={mascots}
                sessionID={slotProps.sessionID}
                api={{ data: context.data, renderer: context.renderer }}
              />
            )}
          </Show>
        </Show>
      ),
    })

    const unsubHome = context.ui.slot({
      append: "app",
      render: () => (
        <Show when={mascotVisible() && context.ui.router.current().type === "home"}>
          <HomeMascot
            mascots={mascots}
            api={{ renderer: context.renderer }}
          />
        </Show>
      ),
    })

    context.keymap.layer(() => ({
      commands: [
        {
          id: "mascot.toggle",
          title: "Mascot: Toggle visibility",
          description: "Show/hide mascot character",
          palette: true,
          run: () => {
            const next = !mascotVisible()
            log("INFO", `mascot.toggle -> ${next}`)
            if (!next) {
              setMascotVisible(false)
              setPhaseMachineOn(false)
              stopPhaseMachine()
              hideHomeMascotPosition()
            } else {
              setMascotVisible(true)
              setPhaseMachineOn(true)
              showHomeMascotPosition()
              setForceSidebarRebuild(forceSidebarRebuild() + 1)
              resetLastBusySessionId()
              resumeBusyState()
              restoreMascotPosition()
              setTimeout(() => triggerEasterIfBusy(), 1500)
            }
            context.ui.toast.show({ message: `Mascot ${next ? "ON" : "OFF"}` })
          },
        },
        {
          id: "mascot.easter",
          title: "Mascot: Toggle easter eggs",
          description: "Turn Phase Machine on/off",
          palette: true,
          run: () => {
            const next = !phaseMachineOn()
            setPhaseMachineOn(next)
            if (!next) stopPhaseMachine()
            else {
              resetLastBusySessionId()
              triggerEasterIfBusy()
            }
            context.ui.toast.show({ message: `Easter: ${next ? "ON" : "OFF"}` })
          },
        },
        {
          id: "mascot.switch",
          title: "Mascot: Switch character",
          description: "Cycle through yueer, baozi, and cat",
          palette: true,
          run: () => {
            const next = switchMascot()
            if (next) {
              context.ui.toast.show({ message: `Mascot: ${next}` })
            }
          },
        },
        {
          id: "mascot.toggleWalk",
          title: "Mascot: Toggle walking",
          description: "Enable/disable random walking",
          palette: true,
          run: () => {
            if (toggleMascotWalk()) {
              context.ui.toast.show({ message: "Mascot walk toggled" })
            }
          },
        },
      ],
    }))

    const scatterTimer = setTimeout(() => emitScatter(), 100)
    const versionTimer = setTimeout(() => emitVersion(pluginVersion), 2000)

    return () => {
      clearTimeout(scatterTimer)
      clearTimeout(versionTimer)
      unsubSidebar()
      unsubHome()
      resetSingletonRenderers()
      resetHomeMascot()
    }
  },
})
