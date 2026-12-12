import type { ProcessEntry, ServiceEntry } from "@/shared/types/tasks";
import { APP_RULES, WINDOWS_NAMES, type AppRule } from "./appRules";

/**
 * Turns the flat process and service lists into named groups ("Discord", "PostgreSQL", "Windows").
 *
 * Priority for each process:
 *   1. a rule the user created (regrouping),
 *   2. a built-in rule for a well-known program,
 *   3. Windows itself (system folder or a known Windows image name),
 *   4. the program's own folder name, e.g. C:\Program Files\Foo\bar.exe -> "Foo",
 *   5. the executable name.
 * Services follow the process that hosts them, so a PostgreSQL service sits inside PostgreSQL
 * while the many svchost-hosted services sit inside Windows.
 */

export type GroupCategory = "apps" | "background" | "windows";
export type GroupKind = "app" | "windows";

export interface Group {
  key: string;
  name: string;
  icon: string;
  kind: GroupKind;
  category: GroupCategory;
  /** True when at least one member is here because the user moved it (regrouping). */
  custom: boolean;
  processes: ProcessEntry[];
  services: ServiceEntry[];
  cpu: number;
  memory: number;
}

/** Rules the user made: key is `proc:<image name>` or `svc:<service name>`, value the group name. */
export type CustomRules = Record<string, string>;

export const WINDOWS_KEY = "builtin:windows";
export const processRuleKey = (name: string) => `proc:${name.toLowerCase()}`;
export const serviceRuleKey = (name: string) => `svc:${name.toLowerCase()}`;
/** Key of a group made from a plain name: the same for auto-detected and user-made groups, so they merge. */
export const groupKeyForName = (name: string) => `app:${name.trim().toLowerCase()}`;

const WINDOWS_DIR = /^[a-z]:\\windows\\/i;
const PROGRAM_FILES = /\\program files(?: \(x86\))?\\([^\\]+)\\/i;
const APP_DATA = /\\appdata\\(?:local|roaming)\\(?:programs\\)?([^\\]+)\\/i;
const WINDOWS_APPS = /\\windowsapps\\([^\\]+?)_/i;
const GENERIC_FOLDERS = new Set(["common files", "windowsapps", "microsoft", "programs", "temp", "packages", "system32", "syswow64"]);

function titleCase(text: string): string {
  return text.replace(/[-_.]+/g, " ").replace(/\b([a-z])/g, (c) => c.toUpperCase()).trim();
}

/** A readable program name derived from where the executable lives. */
export function nameFromPath(exe: string | null, imageName: string): string {
  if (exe) {
    const store = WINDOWS_APPS.exec(exe);
    if (store) {
      // "Microsoft.WindowsTerminal" -> "WindowsTerminal"; keep it readable
      const pieces = store[1].split(".");
      return titleCase(pieces[pieces.length - 1].replace(/([a-z])([A-Z])/g, "$1 $2"));
    }
    for (const pattern of [PROGRAM_FILES, APP_DATA]) {
      const found = pattern.exec(exe);
      if (found && !GENERIC_FOLDERS.has(found[1].toLowerCase())) return found[1];
    }
  }
  return titleCase(imageName.replace(/\.exe$/i, ""));
}

function matchRule(rules: AppRule[], process: ProcessEntry): AppRule | undefined {
  return rules.find(
    (rule) => rule.names?.some((re) => re.test(process.name)) || (process.exe && rule.paths?.some((re) => re.test(process.exe as string)))
  );
}

function matchServiceRule(rules: AppRule[], service: ServiceEntry): AppRule | undefined {
  return rules.find((rule) => rule.services?.some((re) => re.test(service.name) || re.test(service.display_name)));
}

function isWindowsProcess(process: ProcessEntry): boolean {
  if (WINDOWS_NAMES.has(process.name.toLowerCase())) return true;
  return process.exe !== null && WINDOWS_DIR.test(process.exe);
}

interface Placement {
  key: string;
  name: string;
  icon: string;
  kind: GroupKind;
  viaCustom?: boolean;
}

const WINDOWS_PLACEMENT: Placement = { key: WINDOWS_KEY, name: "Windows", icon: "WindowsLogo", kind: "windows" };

const placementFromRule = (rule: AppRule): Placement => ({ key: `builtin:${rule.id}`, name: rule.name, icon: rule.icon, kind: "app" });
/**
 * A group the user chose by name. If the name matches a known app (or Windows, or a group the
 * app detected on its own) it joins that group instead of creating a look-alike.
 */
function placementFromCustom(name: string, rules: AppRule[]): Placement {
  const clean = name.trim();
  const lower = clean.toLowerCase();
  if (lower === "windows") return { ...WINDOWS_PLACEMENT, viaCustom: true };
  const rule = rules.find((r) => r.name.toLowerCase() === lower);
  if (rule) return { ...placementFromRule(rule), viaCustom: true };
  return { key: groupKeyForName(clean), name: clean, icon: "Layers", kind: "app", viaCustom: true };
}

export function groupTasks(
  processes: ProcessEntry[],
  services: ServiceEntry[],
  custom: CustomRules = {},
  rules: AppRule[] = APP_RULES
): Group[] {
  const byPid = new Map(processes.map((p) => [p.pid, p]));
  const placementOfPid = new Map<number, Placement>();

  const placeProcess = (process: ProcessEntry, depth = 0): Placement => {
    const cached = placementOfPid.get(process.pid);
    if (cached) return cached;

    let placement: Placement;
    const mine = custom[processRuleKey(process.name)];
    const rule = matchRule(rules, process);

    if (mine) {
      placement = placementFromCustom(mine, rules);
    } else if (rule?.inheritFromParent) {
      const parent = process.parent_pid !== null ? byPid.get(process.parent_pid) : undefined;
      placement = parent && depth < 4 ? placeProcess(parent, depth + 1) : placementFromRule(rule);
      if (placement.key === WINDOWS_KEY) placement = placementFromRule(rule);
    } else if (rule) {
      placement = placementFromRule(rule);
    } else if (isWindowsProcess(process)) {
      placement = WINDOWS_PLACEMENT;
    } else {
      const name = nameFromPath(process.exe, process.name);
      placement = { key: groupKeyForName(name), name, icon: "Package", kind: "app" };
    }

    placementOfPid.set(process.pid, placement);
    return placement;
  };

  const groups = new Map<string, Group>();
  const ensure = (placement: Placement): Group => {
    let group = groups.get(placement.key);
    if (!group) {
      group = {
        ...placement,
        category: placement.kind === "windows" ? "windows" : "background",
        custom: false,
        processes: [],
        services: [],
        cpu: 0,
        memory: 0,
      };
      groups.set(placement.key, group);
    }
    return group;
  };

  for (const process of processes) {
    const placement = placeProcess(process);
    const group = ensure(placement);
    if (placement.viaCustom) group.custom = true;
    group.processes.push(process);
    group.cpu += process.cpu_percent;
    group.memory += process.memory_bytes;
    if (process.has_window && group.kind !== "windows") group.category = "apps";
  }

  for (const service of services) {
    const mine = custom[serviceRuleKey(service.name)];
    let placement: Placement;
    const host = service.pid > 0 ? byPid.get(service.pid) : undefined;

    if (mine) placement = placementFromCustom(mine, rules);
    else if (host && placeProcess(host).key !== WINDOWS_KEY) placement = placeProcess(host);
    else {
      const rule = matchServiceRule(rules, service);
      placement = rule ? placementFromRule(rule) : WINDOWS_PLACEMENT;
    }
    const group = ensure(placement);
    if (placement.viaCustom) group.custom = true;
    group.services.push(service);
  }

  // Groups made only of services (e.g. a stopped database) are background items
  for (const group of groups.values()) {
    group.processes.sort((a, b) => b.memory_bytes - a.memory_bytes);
    group.services.sort((a, b) => a.display_name.localeCompare(b.display_name));
    group.cpu = Math.round(group.cpu * 10) / 10;
  }
  return [...groups.values()];
}

export type SortKey = "cpu" | "memory" | "name" | "count";

export function sortGroups(groups: Group[], key: SortKey): Group[] {
  const sorted = [...groups];
  sorted.sort((a, b) => {
    // Windows always last: it is the biggest, least interesting group
    if (a.kind === "windows" !== (b.kind === "windows")) return a.kind === "windows" ? 1 : -1;
    switch (key) {
      case "cpu":
        return b.cpu - a.cpu || b.memory - a.memory;
      case "memory":
        return b.memory - a.memory;
      case "count":
        return b.processes.length - a.processes.length || b.memory - a.memory;
      case "name":
        return a.name.localeCompare(b.name);
    }
  });
  return sorted;
}

export type ViewFilter = "all" | GroupCategory;

/** Applies the category tabs and the search box. A group matches when its name, a process or a service does. */
export function filterGroups(groups: Group[], view: ViewFilter, query: string): Group[] {
  const q = query.trim().toLowerCase();
  return groups
    .filter((g) => view === "all" || g.category === view)
    .filter((g) => {
      if (!q) return true;
      return (
        g.name.toLowerCase().includes(q) ||
        g.processes.some((p) => p.name.toLowerCase().includes(q) || String(p.pid) === q || p.exe?.toLowerCase().includes(q)) ||
        g.services.some((s) => s.name.toLowerCase().includes(q) || s.display_name.toLowerCase().includes(q))
      );
    });
}

/**
 * While searching, shows only the matching rows inside each group. A group whose own name
 * matches keeps all its rows.
 */
export function narrowToQuery(group: Group, query: string): Group {
  const q = query.trim().toLowerCase();
  if (!q || group.name.toLowerCase().includes(q)) return group;
  const processes = group.processes.filter((p) => p.name.toLowerCase().includes(q) || String(p.pid) === q || p.exe?.toLowerCase().includes(q));
  const services = group.services.filter((s) => s.name.toLowerCase().includes(q) || s.display_name.toLowerCase().includes(q));
  return { ...group, processes, services };
}

/** Names of all groups the user could move something into. */
export function groupChoices(groups: Group[], custom: CustomRules): string[] {
  const names = new Set<string>(groups.filter((g) => g.kind !== "windows").map((g) => g.name));
  for (const name of Object.values(custom)) names.add(name);
  names.add("Windows");
  return [...names].sort((a, b) => a.localeCompare(b));
}
