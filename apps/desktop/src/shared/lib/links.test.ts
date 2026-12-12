import { beforeEach, describe, expect, it, vi } from "vitest";

const open = vi.fn();
vi.mock("@tauri-apps/plugin-shell", () => ({ open: (...a: unknown[]) => open(...a) }));

import { LINKS, openExternal } from "./links";

describe("external links", () => {
  beforeEach(() => {
    open.mockReset();
    vi.restoreAllMocks();
  });

  it("points at the author's GitHub and Ko-fi", () => {
    expect(LINKS.github).toBe("https://github.com/AdRohal");
    expect(LINKS.kofi).toBe("https://ko-fi.com/adrohal");
  });

  it("opens https links through the desktop shell", async () => {
    (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__ = {};
    await openExternal(LINKS.kofi);
    expect(open).toHaveBeenCalledWith("https://ko-fi.com/adrohal");
    delete (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__;
  });

  it("never opens anything that is not https", async () => {
    (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__ = {};
    const win = vi.spyOn(window, "open").mockReturnValue(null);
    for (const bad of ["http://example.com", "file:///C:/Windows/System32/cmd.exe", "javascript:alert(1)", "calc.exe", "ms-settings:network"]) {
      await openExternal(bad);
    }
    expect(open).not.toHaveBeenCalled();
    expect(win).not.toHaveBeenCalled();
    delete (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__;
  });
});
