import { describe, expect, it } from "vitest";
import type { ProcessEntry, ServiceEntry } from "@/shared/types/tasks";
import {
  groupKeyForName,
  filterGroups,
  groupChoices,
  groupTasks,
  narrowToQuery,
  nameFromPath,
  processRuleKey,
  serviceRuleKey,
  sortGroups,
  WINDOWS_KEY,
} from "./grouping";

let nextPid = 100;
const proc = (name: string, over: Partial<ProcessEntry> = {}): ProcessEntry => ({
  pid: nextPid++,
  parent_pid: null,
  name,
  exe: null,
  cpu_percent: 0,
  memory_bytes: 1_000_000,
  start_time: 1,
  status: "Run",
  has_window: false,
  protected: false,
  can_end: true,
  ...over,
});
const svc = (name: string, over: Partial<ServiceEntry> = {}): ServiceEntry => ({
  name,
  display_name: name,
  state: "running",
  pid: 0,
  kind: "own",
  ...over,
});
const find = (groups: ReturnType<typeof groupTasks>, name: string) => groups.find((g) => g.name === name);

describe("grouping well-known apps", () => {
  it("collects all Discord processes under one group", () => {
    const groups = groupTasks(
      [proc("Discord.exe", { memory_bytes: 300 }), proc("Discord.exe", { memory_bytes: 200 }), proc("Update.exe", { exe: "C:\\Users\\a\\AppData\\Local\\Discord\\Update.exe" })],
      []
    );
    const discord = find(groups, "Discord")!;
    expect(discord.processes).toHaveLength(3);
    expect(discord.memory).toBe(500 + 1_000_000);
    expect(groups).toHaveLength(1);
  });

  it("recognises VS Code, Spotify and PostgreSQL by name or path", () => {
    const groups = groupTasks(
      [
        proc("Code.exe"),
        proc("Spotify.exe"),
        proc("postgres.exe"),
        proc("pg_ctl.exe"),
        proc("whatever.exe", { exe: "C:\\Program Files\\PostgreSQL\\16\\bin\\whatever.exe" }),
      ],
      []
    );
    expect(find(groups, "Visual Studio Code")?.processes).toHaveLength(1);
    expect(find(groups, "Spotify")?.processes).toHaveLength(1);
    expect(find(groups, "PostgreSQL")?.processes).toHaveLength(3);
  });

  it("falls back to the program folder, then the image name", () => {
    const groups = groupTasks(
      [
        proc("tool.exe", { exe: "C:\\Program Files\\Acme Corp\\tool.exe" }),
        proc("helper.exe", { exe: "C:\\Program Files (x86)\\Acme Corp\\bin\\helper.exe" }),
        proc("lonely-thing.exe"),
      ],
      []
    );
    expect(find(groups, "Acme Corp")?.processes).toHaveLength(2);
    expect(find(groups, "Lonely Thing")?.processes).toHaveLength(1);
  });

  it("reads Store app and AppData folders", () => {
    expect(nameFromPath("C:\\Program Files\\WindowsApps\\Microsoft.WindowsTerminal_1.2_x64__8wekyb3d8bbwe\\wt.exe", "wt.exe")).toBe("Windows Terminal");
    expect(nameFromPath("C:\\Users\\a\\AppData\\Local\\Programs\\Foo App\\foo.exe", "foo.exe")).toBe("Foo App");
    expect(nameFromPath("C:\\Program Files\\Common Files\\x\\y.exe", "y.exe")).toBe("Y");
  });
});

describe("Windows and services", () => {
  it("puts system processes in Windows, by folder or by image name", () => {
    const groups = groupTasks(
      [proc("svchost.exe"), proc("mystery.exe", { exe: "C:\\Windows\\System32\\mystery.exe" }), proc("Registry"), proc("System")],
      []
    );
    expect(groups).toHaveLength(1);
    expect(groups[0].key).toBe(WINDOWS_KEY);
    expect(groups[0].processes).toHaveLength(4);
  });

  it("nests svchost-hosted services under Windows as a service list", () => {
    const host = proc("svchost.exe");
    const groups = groupTasks([host], [svc("EventLog", { pid: host.pid, kind: "shared" }), svc("Spooler"), svc("Dhcp", { pid: host.pid })]);
    const windows = groups.find((g) => g.key === WINDOWS_KEY)!;
    expect(windows.services.map((s) => s.name).sort()).toEqual(["Dhcp", "EventLog", "Spooler"]);
  });

  it("puts a service inside the app that hosts it", () => {
    const pg = proc("postgres.exe");
    const groups = groupTasks([pg], [svc("postgresql-x64-16", { pid: pg.pid }), svc("postgresql-x86-9", { state: "stopped" })]);
    const postgres = find(groups, "PostgreSQL")!;
    expect(postgres.services).toHaveLength(2);
    expect(groups.find((g) => g.key === WINDOWS_KEY)).toBeUndefined();
  });

  it("matches stopped services by name pattern", () => {
    const groups = groupTasks([], [svc("MySQL80", { state: "stopped" }), svc("Fax", { state: "stopped" })]);
    expect(find(groups, "MySQL / MariaDB")?.services).toHaveLength(1);
    expect(groups.find((g) => g.key === WINDOWS_KEY)?.services).toHaveLength(1);
  });

  it("gives WebView2 helpers to the app that started them", () => {
    const app = proc("MyTool.exe", { exe: "C:\\Program Files\\MyTool\\MyTool.exe" });
    const helper = proc("msedgewebview2.exe", { parent_pid: app.pid });
    const orphan = proc("msedgewebview2.exe", { parent_pid: 1 });
    const groups = groupTasks([app, helper, orphan], []);
    expect(find(groups, "MyTool")?.processes).toHaveLength(2);
    expect(find(groups, "Edge WebView2")?.processes).toHaveLength(1);
  });
});

describe("categories", () => {
  it("marks a group as an app only when one of its processes has a window", () => {
    const groups = groupTasks(
      [proc("Discord.exe", { has_window: true }), proc("Discord.exe"), proc("postgres.exe"), proc("svchost.exe", { has_window: true })],
      []
    );
    expect(find(groups, "Discord")?.category).toBe("apps");
    expect(find(groups, "PostgreSQL")?.category).toBe("background");
    expect(groups.find((g) => g.key === WINDOWS_KEY)?.category).toBe("windows");
  });
});

describe("regrouping by the user", () => {
  it("moves a process to a custom group and can merge several programs", () => {
    const custom = { [processRuleKey("Discord.exe")]: "Social", [processRuleKey("Telegram.exe")]: "Social" };
    const groups = groupTasks([proc("Discord.exe"), proc("Telegram.exe"), proc("Spotify.exe")], [], custom);
    const social = find(groups, "Social")!;
    expect(social.custom).toBe(true);
    expect(social.key).toBe(groupKeyForName("Social"));
    expect(social.processes).toHaveLength(2);
    expect(find(groups, "Discord")).toBeUndefined();
    expect(find(groups, "Spotify")).toBeDefined();
  });

  it("lets the user move something into Windows' neighbour groups and back out by deleting the rule", () => {
    const base = groupTasks([proc("Discord.exe")], []);
    const moved = groupTasks([proc("Discord.exe")], [], { [processRuleKey("discord.exe")]: "Work" });
    const reset = groupTasks([proc("Discord.exe")], [], {});
    expect(find(base, "Discord")).toBeDefined();
    expect(find(moved, "Work")).toBeDefined();
    expect(find(reset, "Discord")).toBeDefined();
  });

  it("merges into an existing group instead of making a look-alike", () => {
    const custom = { [processRuleKey("Telegram.exe")]: "discord", [processRuleKey("tool2.exe")]: "Windows", [processRuleKey("x.exe")]: "acme corp" };
    const groups = groupTasks(
      [proc("Discord.exe"), proc("Telegram.exe"), proc("tool2.exe"), proc("svchost.exe"), proc("y.exe", { exe: "C:\\Program Files\\Acme Corp\\y.exe" }), proc("x.exe")],
      [],
      custom
    );
    expect(groups.filter((g) => g.name.toLowerCase() === "discord")).toHaveLength(1);
    expect(find(groups, "Discord")?.processes).toHaveLength(2);
    expect(find(groups, "Discord")?.custom).toBe(true);
    expect(groups.find((g) => g.key === WINDOWS_KEY)?.processes).toHaveLength(2);
    expect(groups.filter((g) => g.name === "Acme Corp")).toHaveLength(1);
    expect(find(groups, "Acme Corp")?.processes).toHaveLength(2);
  });

  it("can move a single service to another group", () => {
    const groups = groupTasks([], [svc("Spooler")], { [serviceRuleKey("Spooler")]: "Printing" });
    expect(find(groups, "Printing")?.services).toHaveLength(1);
  });

  it("a custom rule wins over built-in knowledge, and service hosts follow it", () => {
    const pg = proc("postgres.exe");
    const groups = groupTasks([pg], [svc("postgresql-x64-16", { pid: pg.pid })], { [processRuleKey("postgres.exe")]: "Databases" });
    const dbs = find(groups, "Databases")!;
    expect(dbs.processes).toHaveLength(1);
    expect(dbs.services).toHaveLength(1);
  });
});

describe("sorting, filtering, choices", () => {
  const sample = () =>
    groupTasks(
      [proc("Discord.exe", { cpu_percent: 5, memory_bytes: 100 }), proc("Spotify.exe", { cpu_percent: 20, memory_bytes: 50 }), proc("Code.exe", { cpu_percent: 1, memory_bytes: 900, has_window: true }), proc("svchost.exe", { cpu_percent: 90, memory_bytes: 9999 })],
      [svc("EventLog")]
    );

  it("sorts by the chosen column and always keeps Windows last", () => {
    expect(sortGroups(sample(), "cpu").map((g) => g.name)).toEqual(["Spotify", "Discord", "Visual Studio Code", "Windows"]);
    expect(sortGroups(sample(), "memory").map((g) => g.name)).toEqual(["Visual Studio Code", "Discord", "Spotify", "Windows"]);
    expect(sortGroups(sample(), "name").map((g) => g.name)).toEqual(["Discord", "Spotify", "Visual Studio Code", "Windows"]);
  });

  it("filters by category and by search text (name, process, pid, service)", () => {
    const groups = sample();
    expect(filterGroups(groups, "apps", "").map((g) => g.name)).toEqual(["Visual Studio Code"]);
    expect(filterGroups(groups, "windows", "").map((g) => g.name)).toEqual(["Windows"]);
    expect(filterGroups(groups, "all", "spoti").map((g) => g.name)).toEqual(["Spotify"]);
    expect(filterGroups(groups, "all", "eventlog").map((g) => g.name)).toEqual(["Windows"]);
    const pid = String(groups.find((g) => g.name === "Discord")!.processes[0].pid);
    expect(filterGroups(groups, "all", pid).map((g) => g.name)).toEqual(["Discord"]);
    expect(filterGroups(groups, "all", "nothing-matches")).toEqual([]);
  });

  it("narrows a group to the matching rows while searching, unless the group itself matches", () => {
    const groups = groupTasks([proc("Code.exe"), proc("Code.exe", { name: "rg.exe" }), proc("svchost.exe")], [svc("EventLog"), svc("Dhcp")]);
    const vscode = groups.find((g) => g.name === "Visual Studio Code")!;
    expect(narrowToQuery(vscode, "visual").processes).toHaveLength(1);
    expect(narrowToQuery(vscode, "").processes).toHaveLength(1);
    const windows = groups.find((g) => g.key === WINDOWS_KEY)!;
    const narrowed = narrowToQuery(windows, "eventlog");
    expect(narrowed.services.map((s) => s.name)).toEqual(["EventLog"]);
    expect(narrowed.processes).toHaveLength(0);
    expect(windows.services).toHaveLength(2);
  });

  it("offers existing and custom group names as move targets", () => {
    const choices = groupChoices(sample(), { [processRuleKey("x.exe")]: "Work" });
    expect(choices).toEqual(expect.arrayContaining(["Discord", "Spotify", "Work", "Windows"]));
    expect(new Set(choices).size).toBe(choices.length);
  });
});
