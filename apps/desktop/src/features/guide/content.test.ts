import { describe, expect, it } from "vitest";
import * as icons from "@/shared/icons";
import { ROUTES, navigationItems } from "@/app/routes";
import { guideSections } from "./content";

describe("guide content", () => {
  it("has unique section ids and real content", () => {
    const ids = guideSections.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of guideSections) {
      expect(s.title.length, s.id).toBeGreaterThan(2);
      expect(s.summary.length, s.id).toBeGreaterThan(10);
      expect(s.blocks.length, s.id).toBeGreaterThan(0);
    }
  });

  it("only links to routes that exist", () => {
    const routes = new Set<string>(Object.values(ROUTES));
    for (const s of guideSections) if (s.route) expect(routes.has(s.route), s.id).toBe(true);
  });

  it("only uses icons that the app provides", () => {
    for (const s of guideSections) expect(s.icon in icons, `${s.id}: ${s.icon}`).toBe(true);
  });

  it("explains every tool that is in the sidebar", () => {
    const documented = new Set(guideSections.map((s) => s.route));
    for (const item of navigationItems.filter((i) => !["settings", "guide"].includes(i.id))) {
      expect(documented.has(item.path as never), `${item.label} has no guide section`).toBe(true);
    }
  });

  it("keeps tables rectangular", () => {
    for (const s of guideSections)
      for (const b of s.blocks)
        if (b.type === "table") for (const row of b.rows) expect(row.length, `${s.id}: ${row[0]}`).toBe(b.head.length);
  });
});
