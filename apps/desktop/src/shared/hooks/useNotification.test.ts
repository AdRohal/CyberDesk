import { beforeEach, describe, expect, it } from "vitest";
import { useUiStore } from "@/stores/uiStore";
import { useSettingsStore } from "@/stores/settingsStore";
import { showNotification } from "./useNotification";

describe("notifications reach the toasts that are on screen", () => {
  beforeEach(() => {
    useUiStore.setState({ toasts: [] });
    useSettingsStore.getState().reset();
  });

  it("success, warning and info appear with the right look", () => {
    showNotification("success", "Copied", { message: "to clipboard" });
    showNotification("warning", "Careful");
    showNotification("info", "FYI");
    const toasts = useUiStore.getState().toasts;
    expect(toasts.map((t) => t.variant)).toEqual(["success", "warning", "default"]);
    expect(toasts[0]).toMatchObject({ title: "Copied", description: "to clipboard" });
  });

  it("errors stay on screen longer than successes", () => {
    showNotification("success", "ok");
    showNotification("error", "failed");
    const [ok, failed] = useUiStore.getState().toasts;
    expect(failed.duration!).toBeGreaterThan(ok.duration!);
  });

  it("Settings > Notifications off hides everything except errors", () => {
    useSettingsStore.getState().setNotificationsEnabled(false);
    expect(showNotification("success", "quiet")).toBeNull();
    expect(showNotification("info", "quiet")).toBeNull();
    expect(showNotification("error", "Could not end it")).not.toBeNull();
    expect(useUiStore.getState().toasts.map((t) => t.title)).toEqual(["Could not end it"]);
  });
});
