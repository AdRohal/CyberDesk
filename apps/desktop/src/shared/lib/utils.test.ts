import { describe, it, expect } from "vitest";
import { cn, sleep } from "@/shared/lib/utils";

describe("utils", () => {
  describe("cn", () => {
    it("merges class names and resolves Tailwind conflicts", () => {
      expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
    });

    it("ignores falsy values", () => {
      const falsy = "";
      expect(cn("base", falsy && "hidden", undefined, "extra")).toBe("base extra");
    });
  });

  describe("sleep", () => {
    it("resolves after the specified duration", async () => {
      const start = Date.now();
      await sleep(20);
      expect(Date.now() - start).toBeGreaterThanOrEqual(15);
    });
  });
});
