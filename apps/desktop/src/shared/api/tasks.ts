import { invoke } from "@/services/backend";
import { errorMessage } from "@/shared/api/diagnostics";
import type { EndResult, EndTarget, TaskSnapshot } from "@/shared/types/tasks";

async function call<T>(command: string, args: Record<string, unknown> = {}): Promise<T> {
  try {
    return await invoke<T>(command, args);
  } catch (error) {
    throw new Error(errorMessage(error));
  }
}

export const tasksApi = {
  snapshot: () => call<TaskSnapshot>("get_task_snapshot"),
  endProcesses: (targets: EndTarget[]) => call<EndResult[]>("end_processes", { targets }),
};
