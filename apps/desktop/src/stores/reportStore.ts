import { create } from "zustand";
import type { NewReportEntry, ReportEntry } from "@/shared/lib/report";

/**
 * Session report.
 *
 * Results the user chooses to keep while working. Memory only: it is gone when the app closes,
 * unless the user exports it first. That keeps CyberDesk stateless.
 */
interface ReportStore {
  entries: ReportEntry[];
  add: (entry: NewReportEntry) => void;
  remove: (id: string) => void;
  clear: () => void;
}

let counter = 0;

export const useReportStore = create<ReportStore>((set) => ({
  entries: [],
  add: (entry) =>
    set((state) => ({
      entries: [...state.entries, { ...entry, id: `r${Date.now()}-${counter++}`, at: new Date().toISOString() }],
    })),
  remove: (id) => set((state) => ({ entries: state.entries.filter((e) => e.id !== id) })),
  clear: () => set({ entries: [] }),
}));
