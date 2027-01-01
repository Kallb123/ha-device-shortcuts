import { describe, expect, test } from "vitest";
import { deviceIdFromAction, withDevice } from "../src/device-action";

const ID = "b132f13eab2b655851453468c01965d0";
const PATH = `/config/devices/device/${ID}`;

describe("deviceIdFromAction", () => {
  test.each([PATH, `${PATH}/`])("reads the device from %s", (path) => {
    expect(
      deviceIdFromAction({ action: "navigate", navigation_path: path }),
    ).toBe(ID);
  });

  test.each([
    "",
    "/config/devices/dashboard",
    "/config/devices/device",
    "/config/devices/device/",
    `${PATH}/settings`,
    `${PATH}?tab=1`,
    `/lovelace${PATH}`,
    `https://example.com${PATH}`,
    "/lovelace/0",
    undefined,
    42,
  ])("does not match the path %s", (path) => {
    expect(
      deviceIdFromAction({ action: "navigate", navigation_path: path }),
    ).toBeUndefined();
  });

  test("does not match a missing path", () => {
    expect(deviceIdFromAction({ action: "navigate" })).toBeUndefined();
  });

  test("does not match other action types", () => {
    expect(
      deviceIdFromAction({ action: "url", url_path: PATH }),
    ).toBeUndefined();
    expect(
      deviceIdFromAction({ action: "more-info", navigation_path: PATH }),
    ).toBeUndefined();
  });

  test("does not match a card with no action", () => {
    expect(deviceIdFromAction(undefined)).toBeUndefined();
  });
});

describe("withDevice", () => {
  test("creates a navigate action", () => {
    expect(withDevice(undefined, ID)).toEqual({
      action: "navigate",
      navigation_path: PATH,
    });
  });

  test.each([undefined, ""])("has an empty path for device ID %o", (id) => {
    expect(withDevice(undefined, id)).toEqual({
      action: "navigate",
      navigation_path: "",
    });
  });

  test("keeps the other options of a navigate action", () => {
    const options = {
      navigation_replace: true,
      confirmation: { text: "Leave the dashboard?" },
    };

    expect(
      withDevice(
        { action: "navigate", navigation_path: "/lovelace/0", ...options },
        ID,
      ),
    ).toEqual({ action: "navigate", navigation_path: PATH, ...options });
  });

  test("drops the options of other action types", () => {
    expect(
      withDevice({ action: "url", url_path: "https://example.com" }, ID),
    ).toEqual({ action: "navigate", navigation_path: PATH });
  });

  test("does not change the original, which Home Assistant freezes", () => {
    const original = Object.freeze({
      action: "navigate",
      navigation_path: "/lovelace/0",
    });

    const result = withDevice(original, ID);

    expect(result).not.toBe(original);
    expect(original.navigation_path).toBe("/lovelace/0");
  });

  test("creates actions that deviceIdFromAction can read", () => {
    expect(deviceIdFromAction(withDevice(undefined, ID))).toBe(ID);
  });
});
