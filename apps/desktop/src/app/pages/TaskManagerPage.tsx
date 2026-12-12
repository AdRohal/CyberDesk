import React, { useCallback, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { GlassHeader, Button } from "@/shared/components/ui";
import { staggerContainer, staggerItem } from "@/shared/lib/animations";
import { Search, RotateCw, Sliders, Lock } from "@/shared/icons";
import { cn } from "@/shared/lib/utils";
import { formatBytes, downloadText } from "@/shared/lib/report";
import { errorMessage } from "@/shared/api/diagnostics";
import { tasksApi } from "@/shared/api/tasks";
import { useNotification } from "@/shared/hooks/useNotification";
import { parseRulesFile, rulesToFile, useTaskGroupsStore } from "@/stores/taskGroupsStore";
import { ErrorNote, NativeSelect } from "@/features/diagnostics/components/parts";
import { filterGroups, groupChoices, groupTasks, narrowToQuery, sortGroups, type Group, type SortKey, type ViewFilter } from "@/features/tasks/grouping";
import { useTaskSnapshot } from "@/features/tasks/useTaskSnapshot";
import { TaskTable, type DragPayload, type TaskActions } from "@/features/tasks/components/TaskTable";
import { ConfirmEndDialog, MoveDialog, RulesDialog, type EndRequest, type MoveRequest } from "@/features/tasks/components/TaskDialogs";
import type { ProcessEntry } from "@/shared/types/tasks";

const VIEWS: { id: ViewFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "apps", label: "Apps" },
  { id: "background", label: "Background" },
  { id: "windows", label: "Windows" },
];

function Meter({ label, value, detail, percent }: { label: string; value: string; detail: string; percent: number }) {
  const tone = percent > 90 ? "bg-red-500" : percent > 75 ? "bg-amber-500" : "bg-accent";
  return (
    <div className="rounded-xl border border-glass-border bg-glass-subtle p-4">
      <div className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-1 text-xl font-semibold tabular-nums">{value}</div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={Math.round(percent)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-foreground/10"
      >
        <div className={cn("h-full rounded-full transition-[width] duration-500", tone)} style={{ width: `${Math.min(100, Math.max(1, percent))}%` }} />
      </div>
      <div className="mt-1.5 text-xs text-muted-foreground">{detail}</div>
    </div>
  );
}

export function TaskManagerPage(): React.ReactElement {
  const notify = useNotification();
  const rules = useTaskGroupsStore((s) => s.rules);
  const { move, remove, removeGroup, reset, replaceAll } = useTaskGroupsStore.getState();

  const [intervalMs, setIntervalMs] = useState(3000);
  const { snapshot, error, loading, refresh } = useTaskSnapshot(intervalMs);

  const [query, setQuery] = useState("");
  const [view, setView] = useState<ViewFilter>("all");
  const [sort, setSort] = useState<SortKey>("cpu");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const [ending, setEnding] = useState<{ request: EndRequest; targets: ProcessEntry[]; busy: boolean } | null>(null);
  const [moving, setMoving] = useState<MoveRequest | null>(null);
  const [rulesOpen, setRulesOpen] = useState(false);

  const groups = useMemo(() => (snapshot ? groupTasks(snapshot.processes, snapshot.services, rules) : []), [snapshot, rules]);
  const visible = useMemo(() => {
    const filtered = filterGroups(groups, view, query).map((g) => narrowToQuery(g, query));
    return sortGroups(filtered, sort);
  }, [groups, view, query, sort]);

  // While searching, matching groups open by themselves so the hit is visible
  const effectiveExpanded = useMemo(() => {
    if (!query.trim()) return expanded;
    const all = new Set(expanded);
    for (const g of visible) {
      all.add(g.key);
      if (g.services.length && g.services.length < 40) all.add(`${g.key}#services`);
    }
    return all;
  }, [expanded, visible, query]);

  const counts = useMemo(() => {
    const total: Record<ViewFilter, number> = { all: groups.length, apps: 0, background: 0, windows: 0 };
    for (const g of groups) total[g.category] += 1;
    return total;
  }, [groups]);

  const toggle = useCallback((key: string) => {
    setExpanded((cur) => {
      const next = new Set(cur);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  }, []);

  const askToEnd = useCallback((label: string, processes: ProcessEntry[]) => {
    const endable = processes.filter((p) => p.can_end);
    setEnding({
      busy: false,
      targets: endable,
      request: {
        label,
        count: endable.length,
        protectedCount: processes.filter((p) => p.protected).length,
        adminCount: processes.filter((p) => !p.can_end && !p.protected).length,
        names: endable.map((p) => `${p.name} (PID ${p.pid})`),
      },
    });
  }, []);

  const confirmEnd = async () => {
    if (!ending) return;
    setEnding({ ...ending, busy: true });
    try {
      const results = await tasksApi.endProcesses(ending.targets.map((p) => ({ pid: p.pid, name: p.name, start_time: p.start_time })));
      const ok = results.filter((r) => r.ok).length;
      const failed = results.filter((r) => !r.ok);
      if (failed.length === 0) notify.success(`Ended ${ok} process${ok === 1 ? "" : "es"}`);
      else if (ok === 0) notify.error(`Could not end ${failed.length === 1 ? failed[0].name : `${failed.length} processes`}`, { message: failed[0].message });
      else notify.warning(`Ended ${ok} of ${results.length}`, { message: failed.slice(0, 3).map((f) => `${f.name}: ${f.message}`).join("\n") });
    } catch (e) {
      notify.error("Could not end the task", { message: errorMessage(e) });
    } finally {
      setEnding(null);
      window.setTimeout(() => void refresh(), 500);
    }
  };

  const actions: TaskActions = {
    onEnd: askToEnd,
    onMove: (label, procNames, svcNames) => setMoving({ label, processNames: procNames, serviceNames: svcNames }),
    onDrop: (payload: DragPayload, group: Group) => {
      if (payload.procNames.length + payload.svcNames.length === 0) return;
      move(payload.procNames, payload.svcNames, group.name);
      notify.success(`Moved to ${group.name}`, { message: "Every process with the same program name follows." });
    },
    onRevert: (group) => {
      removeGroup(group.name);
      notify.info("Changes undone", { message: `${group.name} is grouped automatically again.` });
    },
    copy: async (text, what) => {
      try {
        await navigator.clipboard.writeText(text);
        notify.success(`${what} copied`);
      } catch {
        notify.error("Could not copy");
      }
    },
  };

  const importRules = async (file: File) => {
    try {
      if (file.size > 1_000_000) throw new Error("That file is too large");
      replaceAll(parseRulesFile(await file.text()));
      notify.success("Groups imported");
    } catch (e) {
      notify.error("Could not import", { message: errorMessage(e) });
    }
  };

  const ruleCount = Object.keys(rules).length;
  const needAdminCount = snapshot?.processes.filter((p) => !p.can_end && !p.protected).length ?? 0;
  const appCount = counts.apps;
  const runningServices = snapshot?.services.filter((s) => s.state === "running").length ?? 0;
  const memPercent = snapshot && snapshot.memory_total ? (snapshot.memory_used / snapshot.memory_total) * 100 : 0;

  return (
    <motion.div className="space-y-6 pb-12" initial="hidden" animate="visible" variants={staggerContainer}>
      <motion.div variants={staggerItem}>
        <GlassHeader
          title="Task Manager"
          subtitle="Every running program, grouped by app. Windows services are nested under Windows. Drag a program onto another group to organise things your way."
          action={
            <div className="flex items-center gap-2">
              <NativeSelect aria-label="Refresh rate" value={intervalMs} onChange={(e) => setIntervalMs(Number(e.target.value))} className="h-9 w-44">
                <option value={1000}>Every 1 s</option>
                <option value={3000}>Every 3 s</option>
                <option value={10000}>Every 10 s</option>
                <option value={0}>Paused</option>
              </NativeSelect>
              <Button size="sm" variant="glass" onClick={() => void refresh()} disabled={loading}>
                <RotateCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
                Refresh
              </Button>
            </div>
          }
        />
      </motion.div>

      {error && <ErrorNote message={error} />}

      {snapshot && (
        <motion.div variants={staggerItem} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Meter label="CPU" value={`${snapshot.cpu_percent.toFixed(0)}%`} detail={`${snapshot.cpu_count} cores`} percent={snapshot.cpu_percent} />
          <Meter label="Memory" value={formatBytes(snapshot.memory_used)} detail={`of ${formatBytes(snapshot.memory_total)} (${memPercent.toFixed(0)}%)`} percent={memPercent} />
          <div className="rounded-xl border border-glass-border bg-glass-subtle p-4">
            <div className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Apps open</div>
            <div className="mt-1 text-xl font-semibold tabular-nums">{appCount}</div>
            <div className="mt-3 text-xs text-muted-foreground">{groups.length} groups in total</div>
          </div>
          <div className="rounded-xl border border-glass-border bg-glass-subtle p-4">
            <div className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Processes</div>
            <div className="mt-1 text-xl font-semibold tabular-nums">{snapshot.processes.length}</div>
            <div className="mt-3 text-xs text-muted-foreground">
              {runningServices} of {snapshot.services.length} services running
            </div>
          </div>
        </motion.div>
      )}

      {needAdminCount > 0 && (
        <motion.div variants={staggerItem} className="flex items-start gap-3 rounded-xl border border-glass-border bg-glass-subtle p-3 text-sm">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
          <p className="leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">{needAdminCount} processes belong to Windows or another user</span>, so Windows will not let a normal program end them (marked with a lock). Your own programs can be ended normally. To manage the locked ones, close CyberDesk and start it with <em>Run as administrator</em>.
          </p>
        </motion.div>
      )}

      <motion.div variants={staggerItem} className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-[200px] flex-1 sm:max-w-xs">
          <span className="sr-only">Search tasks</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search apps, processes, services, PID"
            className="h-9 w-full rounded-lg border border-glass-border bg-glass-subtle pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>

        <div role="tablist" aria-label="Show" className="flex rounded-lg border border-glass-border bg-glass-subtle p-0.5">
          {VIEWS.map((v) => (
            <button
              key={v.id}
              role="tab"
              type="button"
              aria-selected={view === v.id}
              onClick={() => setView(v.id)}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                view === v.id ? "bg-accent text-white" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {v.label}
              <span className={cn("ml-1.5 text-xs", view === v.id ? "text-white/80" : "text-muted-foreground")}>{counts[v.id]}</span>
            </button>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={() => setExpanded(new Set(visible.map((g) => g.key)))}>
            Expand all
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setExpanded(new Set())}>
            Collapse all
          </Button>
          <Button size="sm" variant="glass" onClick={() => setRulesOpen(true)}>
            <Sliders className="h-3.5 w-3.5" />
            Your groups{ruleCount > 0 ? ` (${ruleCount})` : ""}
          </Button>
        </div>
      </motion.div>

      <motion.div variants={staggerItem}>
        {loading && !snapshot ? (
          <div className="rounded-xl border border-glass-border p-12 text-center text-sm text-muted-foreground">Reading running programs...</div>
        ) : (
          snapshot && <TaskTable groups={visible} expanded={effectiveExpanded} toggle={toggle} sort={sort} onSort={setSort} actions={actions} />
        )}
      </motion.div>

      <p className="text-xs text-muted-foreground">
        Programs are grouped by what they are, not by PID. Ending a task closes it at once. Processes Windows depends on are protected, and system-owned ones need administrator rights. Your own groups are kept in memory and are lost when you close CyberDesk unless you export them.
      </p>

      <ConfirmEndDialog request={ending?.request ?? null} busy={ending?.busy ?? false} onConfirm={() => void confirmEnd()} onClose={() => setEnding(null)} />
      <MoveDialog
        request={moving}
        choices={groupChoices(groups, rules)}
        onClose={() => setMoving(null)}
        onApply={(group) => {
          if (moving) {
            move(moving.processNames, moving.serviceNames, group);
            notify.success(`Moved to ${group}`);
          }
          setMoving(null);
        }}
      />
      <RulesDialog
        open={rulesOpen}
        rules={rules}
        onClose={() => setRulesOpen(false)}
        onRemove={remove}
        onReset={reset}
        onExport={() => downloadText("cyberdesk-task-groups.json", rulesToFile(rules), "application/json")}
        onImport={(f) => void importRules(f)}
      />
    </motion.div>
  );
}
