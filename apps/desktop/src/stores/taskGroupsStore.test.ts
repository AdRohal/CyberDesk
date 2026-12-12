import { beforeEach, describe, expect, it } from "vitest";
import { parseRulesFile, rulesToFile, useTaskGroupsStore } from "./taskGroupsStore";

describe("task group rules", () => {
  beforeEach(() => useTaskGroupsStore.getState().reset());

  it("moves programs and services, removes one rule, undoes a whole group, resets", () => {
    const s = useTaskGroupsStore.getState();
    s.move(["Discord.exe", "Telegram.exe"], ["Spooler"], " Social ");
    expect(useTaskGroupsStore.getState().rules).toEqual({ "proc:discord.exe": "Social", "proc:telegram.exe": "Social", "svc:spooler": "Social" });

    useTaskGroupsStore.getState().remove("proc:telegram.exe");
    expect(Object.keys(useTaskGroupsStore.getState().rules)).toHaveLength(2);

    s.move(["Code.exe"], [], "Work");
    useTaskGroupsStore.getState().removeGroup("social");
    expect(useTaskGroupsStore.getState().rules).toEqual({ "proc:code.exe": "Work" });

    useTaskGroupsStore.getState().reset();
    expect(useTaskGroupsStore.getState().rules).toEqual({});
  });

  it("round-trips through the export file", () => {
    const rules = { "proc:discord.exe": "Social", "svc:spooler": "Printing" };
    expect(parseRulesFile(rulesToFile(rules))).toEqual(rules);
    expect(parseRulesFile(JSON.stringify(rules))).toEqual(rules);
  });

  it("refuses files that are not plain rule maps", () => {
    for (const bad of ["not json", "[]", "null", '{"rules": []}', '{"evil": "x"}', '{"proc:a.exe": 5}', '{"proc:a.exe": ""}', '{"proc:a.exe": "' + "x".repeat(81) + '"}', '{"__proto__": "x"}']) {
      expect(() => parseRulesFile(bad), bad).toThrow();
    }
  });
});
