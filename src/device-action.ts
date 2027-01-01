/** A dashboard action, as saved in a card's `tap_action`. */
export interface ActionConfig {
  action: string;
  [option: string]: unknown;
}

export interface NavigateActionConfig extends ActionConfig {
  action: "navigate";
  navigation_path: string;
}

const DEVICE_PATH = "/config/devices/device/";
const DEVICE_PATH_PATTERN = new RegExp(`^${DEVICE_PATH}([^/?#]+)/?$`);

/** Returns the device that an action opens, if it opens a device page. */
export function deviceIdFromAction(
  action: ActionConfig | undefined,
): string | undefined {
  if (
    action?.action !== "navigate" ||
    typeof action.navigation_path !== "string"
  ) {
    return undefined;
  }
  return DEVICE_PATH_PATTERN.exec(action.navigation_path)?.[1];
}

/**
 * Returns an action that opens a device page. Without a device ID, the path is
 * empty, which is how Home Assistant saves a navigate action with no path yet.
 *
 * Options are only kept from another navigate action. Home Assistant rejects a
 * navigate action that has options from other types, such as `url_path`.
 */
export function withDevice(
  action: ActionConfig | undefined,
  deviceId?: string,
): NavigateActionConfig {
  return {
    ...(action?.action === "navigate" ? action : undefined),
    action: "navigate",
    navigation_path: deviceId ? DEVICE_PATH + deviceId : "",
  };
}
