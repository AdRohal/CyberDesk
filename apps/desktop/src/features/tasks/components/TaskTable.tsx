import React, { useState } from "react";
import * as Menu from "@radix-ui/react-dropdown-menu";
import * as Icons from "@/shared/icons";
import { ChevronRight, MoreHorizontal, StopCircle, Copy, Layers, Lock } from "@/shared/icons";
import { Button } from "@/shared/components/ui";
import { cn } from "@/shared/lib/utils";
import { formatBytes } from "@/shared/lib/report";
import type { ProcessEntry, ServiceEntry } from "@/shared/types/tasks";
import type { Group, SortKey } from "../grouping";

type IconComponent = React.ComponentType<{ className?: string }>;
const iconFor = (name: string): IconComponent => (Icons as unknown as Record<string, IconComponent>)[name] ?? Icons.Package;

export const DRAG_TYPE = "application/x-cyberdesk-task";
export interface DragPayload {
  procNames: string[];
  svcNames: string[];
}

const COLUMNS = "grid grid-cols-[minmax(0,1fr)_64px_72px_96px_36px] md:grid-cols-[minmax(0,1fr)_84px_80px_112px_36px] items-center gap-x-3 px-3";

/** Windows hides the start time (and path) of system-owned processes from normal programs. */
const ago = (epochSeconds: number, now = Date.now()): string => {
  const s = Math.max(0, Math.round(now / 1000 - epochSeconds));
  if (s < 90) return "just now";
  if (s < 5400) return `${Math.round(s / 60)} min ago`;
  if (s < 129600) return `${Math.round(s / 3600)} h ago`;
  return `${Math.round(s / 86400)} d ago`;
};

const cpuTone = (cpu: number) => (cpu >= 50 ? "text-red-500" : cpu >= 15 ? "text-amber-500" : "text-foreground");
const cpuText = (cpu: number) => (cpu === 0 ? "0%" : cpu < 0.1 ? "<0.1%" : `${cpu.toFixed(1)}%`);

export interface TaskActions {
  onEnd: (label: string, processes: ProcessEntry[]) => void;
  onMove: (label: string, procNames: string[], svcNames: string[]) => void;
  onDrop: (payload: DragPayload, group: Group) => void;
  onRevert: (group: Group) => void;
  copy: (text: string, what: string) => void;
}

function RowMenu({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Menu.Root>
      <Menu.Trigger asChild>
        <Button variant="ghost" size="icon" aria-label={label} className="h-7 w-7 text-muted-foreground" onClick={(e) => e.stopPropagation()}>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content
          align="end"
          sideOffset={4}
          className="z-50 min-w-[190px] rounded-lg border border-glass-border bg-background p-1 text-sm shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          {children}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}

function Item({ onSelect, danger, disabled, children }: { onSelect: () => void; danger?: boolean; disabled?: boolean; children: React.ReactNode }) {
  return (
    <Menu.Item
      onSelect={onSelect}
      disabled={disabled}
      className={cn(
        "flex cursor-pointer select-none items-center gap-2 rounded-md px-2.5 py-2 outline-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40",
        danger ? "text-red-500 data-[highlighted]:bg-red-500/10" : "data-[highlighted]:bg-foreground/[0.07]"
      )}
    >
      {children}
    </Menu.Item>
  );
}

function ProcessRow({ process, actions }: { process: ProcessEntry; actions: TaskActions }) {
  const payload: DragPayload = { procNames: [process.name], svcNames: [] };
  return (
    <div
      className={cn(COLUMNS, "min-h-11 border-t border-foreground/[0.07] bg-foreground/[0.015] py-1.5 text-sm")}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData(DRAG_TYPE, JSON.stringify(payload));
        e.dataTransfer.effectAllowed = "move";
      }}
      title={process.exe ?? process.name}
    >
      <div className="min-w-0 pl-9">
        <div className="flex items-center gap-1.5">
          <span className="truncate">{process.name}</span>
          {!process.can_end && !process.protected && <Lock className="h-3 w-3 shrink-0 text-muted-foreground" aria-label="Needs administrator rights to end" />}
        </div>
        <div className="truncate text-xs text-muted-foreground">
          PID {process.pid}
          {process.start_time > 0 ? ` · started ${ago(process.start_time)}` : process.exe ? "" : " · system process"}
          {process.has_window ? " · window" : ""}
        </div>
      </div>
      <div className="text-right text-xs text-muted-foreground max-md:hidden" />
      <div className={cn("text-right font-mono text-xs", cpuTone(process.cpu_percent))}>{cpuText(process.cpu_percent)}</div>
      <div className="text-right font-mono text-xs">{formatBytes(process.memory_bytes)}</div>
      <RowMenu label={`Actions for ${process.name}`}>
        <Item onSelect={() => actions.onEnd(`${process.name} (PID ${process.pid})`, [process])} danger disabled={!process.can_end}>
          <StopCircle className="h-4 w-4" /> {process.protected ? "Protected" : process.can_end ? "End task" : "Needs administrator"}
        </Item>
        <Item onSelect={() => actions.onMove(process.name, [process.name], [])}>
          <Layers className="h-4 w-4" /> Move to group...
        </Item>
        {process.exe && (
          <Item onSelect={() => actions.copy(process.exe as string, "Path")}>
            <Copy className="h-4 w-4" /> Copy path
          </Item>
        )}
        <Item onSelect={() => actions.copy(String(process.pid), "PID")}>
          <Copy className="h-4 w-4" /> Copy PID
        </Item>
      </RowMenu>
    </div>
  );
}

const stateTone: Record<ServiceEntry["state"], string> = {
  running: "border-green-500/30 bg-green-500/10 text-green-500",
  stopped: "border-glass-border bg-glass-subtle text-muted-foreground",
  starting: "border-amber-500/30 bg-amber-500/10 text-amber-500",
  stopping: "border-amber-500/30 bg-amber-500/10 text-amber-500",
  paused: "border-amber-500/30 bg-amber-500/10 text-amber-500",
  unknown: "border-glass-border bg-glass-subtle text-muted-foreground",
};

function ServiceRow({ service, actions }: { service: ServiceEntry; actions: TaskActions }) {
  return (
    <div
      className={cn(COLUMNS, "min-h-10 border-t border-foreground/[0.07] py-1.5 text-sm")}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData(DRAG_TYPE, JSON.stringify({ procNames: [], svcNames: [service.name] } satisfies DragPayload));
        e.dataTransfer.effectAllowed = "move";
      }}
    >
      <div className="min-w-0 pl-14">
        <div className="truncate">{service.display_name}</div>
        <div className="truncate font-mono text-[11px] text-muted-foreground">
          {service.name}
          {service.pid > 0 ? ` · PID ${service.pid}` : ""}
          {service.kind === "shared" ? " · shared host" : ""}
        </div>
      </div>
      <div className="max-md:hidden" />
      <div className="col-span-2 text-right">
        <span className={cn("inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize", stateTone[service.state])}>{service.state}</span>
      </div>
      <RowMenu label={`Actions for service ${service.name}`}>
        <Item onSelect={() => actions.onMove(`service ${service.name}`, [], [service.name])}>
          <Layers className="h-4 w-4" /> Move to group...
        </Item>
        <Item onSelect={() => actions.copy(service.name, "Service name")}>
          <Copy className="h-4 w-4" /> Copy service name
        </Item>
      </RowMenu>
    </div>
  );
}

function ServicesDropdown({ group, open, onToggle, actions }: { group: Group; open: boolean; onToggle: () => void; actions: TaskActions }) {
  const running = group.services.filter((s) => s.state === "running").length;
  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className={cn(COLUMNS, "min-h-10 w-full border-t border-foreground/[0.07] py-1.5 text-left text-sm transition-colors hover:bg-foreground/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring")}
      >
        <span className="flex items-center gap-2 pl-9 font-medium">
          <ChevronRight className={cn("h-3.5 w-3.5 text-muted-foreground transition-transform", open && "rotate-90")} />
          Services
          <span className="font-normal text-muted-foreground">
            {group.services.length} ({running} running)
          </span>
        </span>
        <span className="max-md:hidden" />
        <span />
        <span />
        <span />
      </button>
      {open && group.services.map((s) => <ServiceRow key={s.name} service={s} actions={actions} />)}
    </div>
  );
}

function GroupBlock({
  group,
  open,
  servicesOpen,
  onToggle,
  onToggleServices,
  maxMemory,
  actions,
}: {
  group: Group;
  open: boolean;
  servicesOpen: boolean;
  onToggle: () => void;
  onToggleServices: () => void;
  maxMemory: number;
  actions: TaskActions;
}) {
  const [over, setOver] = useState(false);
  const Icon = iconFor(group.icon);
  const share = maxMemory > 0 ? Math.max(2, Math.round((group.memory / maxMemory) * 100)) : 0;
  const needAdmin = group.processes.filter((p) => !p.can_end && !p.protected).length;
  const parts = [`${group.processes.length} process${group.processes.length === 1 ? "" : "es"}`];
  if (group.services.length) parts.push(`${group.services.length} service${group.services.length === 1 ? "" : "s"}`);
  if (needAdmin > 0) parts.push(`${needAdmin} need admin`);
  const endable = group.processes.filter((p) => p.can_end);

  const accepts = (e: React.DragEvent) => Array.from(e.dataTransfer.types).includes(DRAG_TYPE);

  return (
    <section className={cn("border-t border-glass-border first:border-t-0", over && "bg-accent/10 ring-2 ring-inset ring-accent")} aria-label={group.name}>
      <div
        className={cn(COLUMNS, "min-h-14 cursor-pointer py-2 transition-colors hover:bg-foreground/[0.04]")}
        onClick={onToggle}
        onDragOver={(e) => {
          if (accepts(e)) {
            e.preventDefault();
            setOver(true);
          }
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          setOver(false);
          if (!accepts(e)) return;
          e.preventDefault();
          try {
            actions.onDrop(JSON.parse(e.dataTransfer.getData(DRAG_TYPE)) as DragPayload, group);
          } catch {
            /* not ours */
          }
        }}
      >
        <button
          type="button"
          aria-expanded={open}
          onClick={(e) => {
            e.stopPropagation();
            onToggle();
          }}
          className="flex min-w-0 items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ChevronRight className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-90")} />
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-accent/20 bg-accent/10 text-accent">
            <Icon className="h-[18px] w-[18px]" />
          </span>
          <span className="min-w-0">
            <span className="flex items-center gap-2">
              <span className="truncate font-medium">{group.name}</span>
              {group.custom && <span className="rounded-full border border-accent/30 bg-accent/10 px-1.5 py-px text-[10px] font-medium text-accent">Yours</span>}
              {group.category === "apps" && <span className="rounded-full border border-glass-border px-1.5 py-px text-[10px] text-muted-foreground max-sm:hidden">App</span>}
            </span>
            <span className="block truncate text-xs text-muted-foreground">{parts.join(" · ")}</span>
          </span>
        </button>
        <div className="text-right font-mono text-xs text-muted-foreground max-md:hidden">{group.processes.length}</div>
        <div className={cn("text-right font-mono text-xs", cpuTone(group.cpu))}>{cpuText(group.cpu)}</div>
        <div className="text-right">
          <div className="font-mono text-xs">{formatBytes(group.memory)}</div>
          <div className="mt-1 h-1 overflow-hidden rounded-full bg-glass-subtle">
            <div className="h-full rounded-full bg-accent/70" style={{ width: `${share}%` }} />
          </div>
        </div>
        <RowMenu label={`Actions for ${group.name}`}>
          <Item onSelect={() => actions.onEnd(group.name, group.processes)} danger disabled={endable.length === 0 || group.kind === "windows"}>
            <StopCircle className="h-4 w-4" />{" "}
            {group.kind === "windows" ? "End all: not for Windows" : endable.length === 0 ? "Needs administrator" : `End ${endable.length > 1 ? `all ${endable.length} processes` : "task"}`}
          </Item>
          <Item onSelect={() => actions.onMove(group.name, [...new Set(group.processes.map((p) => p.name))], group.services.map((s) => s.name))} disabled={group.kind === "windows"}>
            <Layers className="h-4 w-4" /> Move whole group...
          </Item>
          {group.custom && (
            <Item onSelect={() => actions.onRevert(group)}>
              <Icons.RotateCw className="h-4 w-4" /> Undo my changes
            </Item>
          )}
        </RowMenu>
      </div>

      {open && (
        <div>
          {group.processes.map((p) => (
            <ProcessRow key={`${p.pid}-${p.start_time}`} process={p} actions={actions} />
          ))}
          {group.services.length > 0 && <ServicesDropdown group={group} open={servicesOpen} onToggle={onToggleServices} actions={actions} />}
        </div>
      )}
    </section>
  );
}

export function TaskTable({
  groups,
  expanded,
  toggle,
  sort,
  onSort,
  actions,
}: {
  groups: Group[];
  expanded: Set<string>;
  toggle: (key: string) => void;
  sort: SortKey;
  onSort: (key: SortKey) => void;
  actions: TaskActions;
}) {
  const maxMemory = Math.max(1, ...groups.map((g) => g.memory));
  const head = (key: SortKey, label: string, align: "left" | "right", className?: string) => (
    <button
      type="button"
      onClick={() => onSort(key)}
      className={cn("text-xs font-medium transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", align === "right" ? "text-right" : "text-left", sort === key ? "text-foreground" : "text-muted-foreground", className)}
      aria-label={`Sort by ${label}`}
    >
      {label}
      {sort === key ? " ↓" : ""}
    </button>
  );

  return (
    <div className="overflow-hidden rounded-xl border border-glass-border bg-glass/30">
      <div className={cn(COLUMNS, "h-9 border-b border-glass-border bg-glass-subtle")} role="row">
        {head("name", "Name", "left", "pl-7")}
        {head("count", "Processes", "right", "max-md:hidden")}
        {head("cpu", "CPU", "right")}
        {head("memory", "Memory", "right")}
        <span />
      </div>
      {groups.length === 0 ? (
        <p className="p-10 text-center text-sm text-muted-foreground">Nothing matches your search or filter.</p>
      ) : (
        groups.map((g) => (
          <GroupBlock
            key={g.key}
            group={g}
            open={expanded.has(g.key)}
            servicesOpen={expanded.has(`${g.key}#services`)}
            onToggle={() => toggle(g.key)}
            onToggleServices={() => toggle(`${g.key}#services`)}
            maxMemory={maxMemory}
            actions={actions}
          />
        ))
      )}
    </div>
  );
}
