import { create } from "zustand";
import type { Toast } from "@/shared/types";

/**
 * UI-only state managed by Zustand.
 *
 * This store holds ephemeral client state such as toast notifications,
 * command palette visibility, and sidebar state.
 */
export interface UiState {
  /** Currently visible toast notifications. */
  toasts: Toast[];
  /** Whether the command palette is open. */
  commandPaletteOpen: boolean;
  /** Add a toast notification. */
  addToast: (toast: Toast) => void;
  /** Remove a toast notification by id. */
  removeToast: (id: string) => void;
  /** Open the command palette. */
  openCommandPalette: () => void;
  /** Close the command palette. */
  closeCommandPalette: () => void;
  /** Toggle the command palette. */
  toggleCommandPalette: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  toasts: [],
  commandPaletteOpen: false,

  addToast: (toast) =>
    set((state) => ({
      toasts: [...state.toasts, toast].slice(-5),
    })),

  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    })),

  openCommandPalette: () => set({ commandPaletteOpen: true }),
  closeCommandPalette: () => set({ commandPaletteOpen: false }),
  toggleCommandPalette: () =>
    set((state) => ({ commandPaletteOpen: !state.commandPaletteOpen })),
}));
