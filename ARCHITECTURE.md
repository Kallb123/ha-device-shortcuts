# Architecture

Device Shortcuts is a single JavaScript file that Home Assistant loads as a dashboard resource. It has no backend and stores nothing of its own.

## The main decision: change the editor, not the action

The plugin adds a **Device info** choice to the action editor. What it saves is Home Assistant's own `navigate` action with a device path.

- **Editing** needs the plugin.
- **Tapping** doesn't. Home Assistant handles the saved action by itself.

If a Home Assistant update breaks the plugin, the option disappears from the editor, but every saved shortcut still works. Cards that understand `navigate` paths keep their features too. For example, the built-in Shortcut card shows the device's name and icon automatically.

A new action type, such as `action: device-info`, would lose all of this, because Home Assistant ignores action types it doesn't know.

## Flow

```mermaid
flowchart LR
  subgraph Editing
    A[Choose Device info] --> B[Choose a device] --> C[Save a navigate action]
  end
  subgraph Tapping
    D[Tap the card] --> E[Home Assistant opens the path]
  end
  C -.-> D
```

When an editor opens, the plugin checks the saved path. If it matches `/config/devices/device/<id>`, the editor shows **Device info** with that device selected, even if the path was typed by hand.

## Hooking into the editor

Home Assistant has an official way to add cards, badges and card features, but not action types. The plugin therefore patches the internal `hui-action-editor` element. Built-in cards use this element for their actions, and so do custom cards that use Home Assistant's `ui_action` selector.

The plugin waits for the element to be defined, then wraps three methods on its prototype:

| Method          | What the wrapper adds                                                            |
| --------------- | -------------------------------------------------------------------------------- |
| `render`        | The device picker after the original output, with the original path field hidden |
| `updated`       | The **Device info** entry in the menu, and the correct menu selection            |
| `_actionPicked` | Handling for **Device info**. Every other choice goes to the original method     |

The device picker is Home Assistant's own: an `ha-form` with a `device` selector. Search, icons and translations come with it.

### Details that matter

- **No device chosen yet.** Choosing **Device info** first saves `navigate` with an empty path. Nothing in that config says "device", so the plugin remembers the choice per editor element, in a `WeakSet`.
- **Getting `hass`.** The editor has a `hass` property in 2026.12 but not in 2027.1. The plugin falls back to the `<home-assistant>` element.
- **Icons.** Menu entries have icons in 2027.1 but not in 2026.12. The plugin adds its icon only if the Navigate entry has one.
- **Templates.** The wrapper returns a template from the plugin's own copy of `lit-html`, which Home Assistant's copy renders. This works while both use compatible major versions.

### When Home Assistant changes

These internals can change in any monthly release. The plugin must never break the editor:

1. Before patching, check that all three methods exist. If one is missing, log one warning and change nothing.
2. Before adding the menu entry, check that the menu's `options` is a list containing `navigate`. If not, leave it alone.
3. If the plugin's own code throws, fall back to the original result.

End-to-end tests against real Home Assistant versions, including the beta, give early notice of a break.

## What has been tested

A prototype of this design ran in real Home Assistant builds, in a phone-sized browser window:

| Case                                                               | 2026.12.4 | 2027.1 beta (frontend 20261230.1) |
| ------------------------------------------------------------------ | --------- | --------------------------------- |
| Add a shortcut to a Button card, save it, tap it, reach the device | Works     | Works                             |
| Reopen a Shortcut card that already has a device path              | Works     | Works                             |
| Switch between Device info, Navigate and URL                       | Works     | Works                             |

It has not been tested in the Android or iOS app. Versions before 2026.12 are untested, and those before 2026.3 can't work because the menu was built differently.

## Alternatives considered

| Option                              | Why not                                                                                              |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------- |
| A custom card with a device picker  | Uses only official APIs, but adds one more card instead of working with the cards people already use |
| A new action type                   | Shortcuts would stop working without the plugin                                                      |
| A Python integration                | Nothing here needs a backend, and it would require a restart to install                              |
| Adding devices to the Navigate list | Best done in Home Assistant itself. If that happens, this plugin is no longer needed                 |

The custom card is the fallback if patching becomes impractical.

## Code layout

| Path                       | Purpose                                                        |
| -------------------------- | -------------------------------------------------------------- |
| `src/index.ts`             | Entry point. Logs the version and, later, installs the patch   |
| `src/device-action.ts`     | Converts between device IDs and `navigate` actions             |
| `test/`                    | Unit tests (Vitest with happy-dom)                             |
| `dev/`                     | Local Home Assistant with demo devices                         |
| `build.mjs`                | Bundles `src/` into `dist/ha-device-shortcuts.js` with esbuild |
| `hacs.json`                | HACS metadata                                                  |
| `.github/workflows/ci.yml` | Runs `npm run check` on pull requests and `main`               |

## Distribution

HACS installs the plugin under its **Dashboard** type, called `plugin` in HACS configuration. HACS looks for a file named after the repository, so the bundle must be called `ha-device-shortcuts.js`.

`dist/` is not committed. Each GitHub release will have the bundle attached, for HACS to download.

TypeScript stays on 6.0 until `typescript-eslint` supports version 7.
