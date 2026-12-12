import { create } from "zustand";
import { processRuleKey, serviceRuleKey, type CustomRules } from "@/features/tasks/grouping";

/**
 * The user's own grouping choices for the Tasks page.
 *
 * Memory only, like everything in CyberDesk: they are gone when the app closes unless the user
 * exports them (Tasks > Groups > Export) and imports them next time.
 */
interface TaskGroupsStore {
  rules: CustomRules;
  /** Move every process with these image names, and these services, into the named group. */
  move: (processNames: string[], serviceNames: string[], group: string) => void;
  remove: (key: string) => void;
  /** Undo every rule that points at this group name. */
  removeGroup: (group: string) => void;
  reset: () => void;
  replaceAll: (rules: CustomRules) => void;
}

export const useTaskGroupsStore = create<TaskGroupsStore>((set) => ({
  rules: {},
  move: (processNames, serviceNames, group) =>
    set((state) => {
      const rules = { ...state.rules };
      for (const name of processNames) rules[processRuleKey(name)] = group.trim();
      for (const name of serviceNames) rules[serviceRuleKey(name)] = group.trim();
      return { rules };
    }),
  remove: (key) =>
    set((state) => {
      const rules = { ...state.rules };
      delete rules[key];
      return { rules };
    }),
  removeGroup: (group) =>
    set((state) => ({
      rules: Object.fromEntries(Object.entries(state.rules).filter(([, value]) => value.toLowerCase() !== group.toLowerCase())),
    })),
  reset: () => set({ rules: {} }),
  replaceAll: (rules) => set({ rules }),
}));

/** Reads an exported rules file. Anything that is not a plain { "proc:x": "Group" } map is refused. */
export function parseRulesFile(text: string): CustomRules {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("That file is not valid JSON");
  }
  const source = (data as { rules?: unknown })?.rules ?? data;
  if (!source || typeof source !== "object" || Array.isArray(source)) throw new Error("That file does not contain grouping rules");

  const rules: CustomRules = {};
  for (const [key, value] of Object.entries(source as Record<string, unknown>)) {
    if (!/^(proc|svc):.{1,260}$/.test(key) || typeof value !== "string" || !value.trim() || value.length > 80) {
      throw new Error(`Invalid rule: ${key.slice(0, 60)}`);
    }
    rules[key] = value.trim();
  }
  if (Object.keys(rules).length > 2000) throw new Error("Too many rules");
  return rules;
}

export function rulesToFile(rules: CustomRules): string {
  return JSON.stringify({ generator: "CyberDesk", kind: "task-groups", version: 1, rules }, null, 2);
}
