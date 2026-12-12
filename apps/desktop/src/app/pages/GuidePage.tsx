import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { GlassHeader, Button } from "@/shared/components/ui";
import { staggerContainer, staggerItem } from "@/shared/lib/animations";
import * as Icons from "@/shared/icons";
import { Search, Info, AlertTriangle } from "@/shared/icons";
import { navigationItems } from "@/app/routes";
import { SupportLinks } from "@/shared/components/SupportLinks";
import { guideSections, type Block, type GuideSection } from "@/features/guide/content";
import { cn, formatShortcut } from "@/shared/lib/utils";

type IconComponent = React.ComponentType<{ className?: string }>;
const iconFor = (name: string): IconComponent => (Icons as unknown as Record<string, IconComponent>)[name] ?? Icons.Info;

/** Plain text of a section, for the search box. */
function searchableText(section: GuideSection): string {
  const parts: string[] = [section.title, section.summary];
  for (const block of section.blocks) {
    if (block.type === "p" || block.type === "tip" || block.type === "warn") parts.push(block.text);
    else if (block.type === "steps") parts.push(...block.items);
    else if (block.type === "table") parts.push(...block.head, ...block.rows.flat());
    else if (block.type === "faq") parts.push(...block.items.flatMap((i) => [i.q, i.a]));
    else if (block.type === "shortcuts") parts.push("keyboard shortcuts ctrl");
  }
  return parts.join(" ").toLowerCase();
}

function BlockView({ block }: { block: Block }): React.ReactElement {
  switch (block.type) {
    case "p":
      return <p className="text-sm leading-relaxed text-muted-foreground">{block.text}</p>;
    case "steps":
      return (
        <ol className="space-y-2">
          {block.items.map((item, i) => (
            <li key={i} className="flex gap-3 text-sm">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/15 text-[11px] font-semibold text-accent">
                {i + 1}
              </span>
              <span className="leading-relaxed">{item}</span>
            </li>
          ))}
        </ol>
      );
    case "table":
      return (
        <div className="overflow-x-auto rounded-lg border border-glass-border">
          <table className="w-full text-sm">
            <thead className="bg-glass-subtle text-left text-xs text-muted-foreground">
              <tr>
                {block.head.map((h) => (
                  <th key={h} className="px-3 py-2 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, i) => (
                <tr key={i} className="border-t border-glass-border align-top">
                  {row.map((cell, j) => (
                    <td key={j} className={cn("px-3 py-2", j === 0 ? "whitespace-nowrap font-medium" : "text-muted-foreground")}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "tip":
    case "warn": {
      const warn = block.type === "warn";
      const Icon = warn ? AlertTriangle : Info;
      return (
        <div
          className={cn(
            "flex gap-2.5 rounded-lg border p-3 text-sm leading-relaxed",
            warn ? "border-amber-500/30 bg-amber-500/10" : "border-accent/25 bg-accent/10"
          )}
        >
          <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", warn ? "text-amber-500" : "text-accent")} />
          <span>{block.text}</span>
        </div>
      );
    }
    case "faq":
      return (
        <div className="divide-y divide-glass-border rounded-lg border border-glass-border">
          {block.items.map((item) => (
            <details key={item.q} className="group px-4 py-3">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {item.q}
                <Icons.ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
            </details>
          ))}
        </div>
      );
    case "shortcuts": {
      const rows = [
        ["Search tools / command palette", "mod+k"],
        ...navigationItems.filter((i) => i.shortcut).map((i) => [`Go to ${i.label}`, i.shortcut as string]),
      ];
      return (
        <div className="overflow-hidden rounded-lg border border-glass-border">
          <table className="w-full text-sm">
            <tbody>
              {rows.map(([label, keys]) => (
                <tr key={keys} className="border-t border-glass-border first:border-t-0">
                  <td className="px-3 py-2">{label}</td>
                  <td className="px-3 py-2 text-right">
                    <kbd className="rounded border border-glass-border bg-glass-subtle px-2 py-0.5 font-mono text-xs">{formatShortcut(keys)}</kbd>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
  }
}

export function GuidePage(): React.ReactElement {
  const [query, setQuery] = useState("");

  const sections = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? guideSections.filter((s) => searchableText(s).includes(q)) : guideSections;
  }, [query]);

  const jump = (id: string) => {
    const reduce = document.documentElement.hasAttribute("data-reduce-motion");
    document.getElementById(`guide-${id}`)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  return (
    <motion.div className="space-y-6 pb-12" initial="hidden" animate="visible" variants={staggerContainer}>
      <motion.div variants={staggerItem}>
        <GlassHeader
          title="Guide"
          subtitle="How to use every tool in CyberDesk, how to read the results, and what to do when something looks wrong."
        />
      </motion.div>

      <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
        <motion.aside variants={staggerItem} className="space-y-3 lg:sticky lg:top-0 lg:self-start">
          <label className="relative block">
            <span className="sr-only">Search the guide</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search the guide"
              className="h-9 w-full rounded-lg border border-glass-border bg-glass-subtle pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
          <nav aria-label="Guide sections" className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
            {sections.map((s) => {
              const Icon = iconFor(s.icon);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => jump(s.id)}
                  className="flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-muted-foreground transition-colors hover:bg-foreground/[0.05] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="whitespace-nowrap lg:whitespace-normal">{s.title}</span>
                </button>
              );
            })}
          </nav>
        </motion.aside>

        <div className="min-w-0 space-y-6">
          {sections.length === 0 && (
            <p className="rounded-xl border border-glass-border p-8 text-center text-sm text-muted-foreground">
              Nothing in the guide matches "{query}".
            </p>
          )}

          {sections.map((s) => {
            const Icon = iconFor(s.icon);
            return (
              <motion.section
                key={s.id}
                id={`guide-${s.id}`}
                variants={staggerItem}
                className="scroll-mt-4 space-y-4 rounded-xl border border-glass-border bg-glass/40 p-5 sm:p-6"
              >
                <header className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-accent/20 bg-accent/10 text-accent">
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <div>
                      <h2 className="text-lg font-semibold leading-tight">{s.title}</h2>
                      <p className="text-sm text-muted-foreground">{s.summary}</p>
                    </div>
                  </div>
                  {s.route && (
                    <Button asChild size="sm" variant="glass">
                      <Link to={s.route}>
                        Open
                        <Icons.ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  )}
                </header>
                {s.blocks.map((b, i) => (
                  <BlockView key={i} block={b} />
                ))}
              </motion.section>
            );
          })}

          {!query && (
            <motion.section variants={staggerItem} className="space-y-3 rounded-xl border border-glass-border bg-glass/40 p-5 sm:p-6">
              <h2 className="text-lg font-semibold">About</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                CyberDesk 0.1.0 is a free, local and stateless security toolkit made by AdRohal. If it saved you time, you can follow the
                work on GitHub or buy a coffee on Ko-fi.
              </p>
              <SupportLinks layout="row" />
            </motion.section>
          )}
        </div>
      </div>
    </motion.div>
  );
}
