# Device Shortcuts for Home Assistant

Adds a **Device info** option to the tap, hold and double-tap actions of Home Assistant dashboard cards. Pick a device from a list and the card opens that device's page.

> [!NOTE]
> This plugin is in early development and has no release yet. See the [open issues](https://github.com/Kallb123/ha-device-shortcuts/issues) for the plan.

<img src="docs/images/prototype.png" alt="Prototype: the Button card editor with a Device info option in the tap behavior menu" width="300">

_Screenshot from the prototype._

## Why

To link a card to a device page, you set its action to **Navigate** and enter a path such as `/config/devices/device/b132f13e…`. On desktop you can copy that path from the address bar. The mobile app has no address bar, so you can't see it.

Since 2026.2, Home Assistant suggests the related device in the Navigate list, but only when the card has an entity. This plugin lets you pick any device, on any card that uses the standard action editor, including buttons and shortcuts with no entity.

## How it works

The plugin only changes the card editor. It saves a standard Navigate action:

```yaml
tap_action:
  action: navigate
  navigation_path: /config/devices/device/b132f13eab2b655851453468c01965d0
```

Your shortcuts keep working if you remove the plugin, and they work on phones and tablets that haven't loaded it.

[ARCHITECTURE.md](ARCHITECTURE.md) explains the design.

## Requirements

- Home Assistant 2026.12 or later
- An administrator account to open the links, because Home Assistant only shows device pages to administrators

## Installation

Installation through [HACS](https://hacs.xyz) will be available from the first release.

## Development

You need Node.js 22.13 or later, and Docker to run a local Home Assistant.

```bash
npm install
```

| Command          | What it does                                              |
| ---------------- | --------------------------------------------------------- |
| `npm run check`  | Runs everything CI runs: types, lint, tests and the build |
| `npm run build`  | Builds `dist/ha-device-shortcuts.js`                      |
| `npm run watch`  | Rebuilds when a file changes                              |
| `npm run format` | Fixes lint and formatting problems                        |
| `npm run ha`     | Starts Home Assistant with demo devices                   |

To try a change in Home Assistant:

1. Run `npm run build`, then `npm run ha`. Build first, because Home Assistant only serves the `dist` folder if it exists at startup.
2. Open <http://localhost:8123> and create an account.
3. Go to **Settings > Dashboards**, add a dashboard and open it. Home Assistant's built-in overview doesn't load custom resources.
4. Check that the browser console shows `ha-device-shortcuts` and a version number.

To use another Home Assistant version, set `HA_VERSION`, for example `HA_VERSION=beta npm run ha`.

## License

[Apache 2.0](LICENSE)
