import { expect, test, vi } from "vitest";

test("logs its version when Home Assistant loads the bundle", async () => {
  const info = vi.spyOn(console, "info").mockImplementation(() => undefined);

  await import("../src/index");

  expect(info).toHaveBeenCalledExactlyOnceWith("ha-device-shortcuts test");
});
