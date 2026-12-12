import { open } from "@tauri-apps/plugin-shell";
import { isDesktopApp } from "@/services/backend";

/** Where people can find the author and support the project. */
export const LINKS = {
  github: "https://github.com/AdRohal",
  kofi: "https://ko-fi.com/adrohal",
} as const;

/**
 * Opens a web address in the user's default browser.
 * Only https links are allowed; anything else is ignored, so a link can never start another program.
 */
export async function openExternal(url: string): Promise<void> {
  if (!/^https:\/\//i.test(url)) return;
  if (isDesktopApp()) {
    await open(url);
  } else {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}
