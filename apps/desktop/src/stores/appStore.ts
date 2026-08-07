import { create } from "zustand";
import type { ReactNode } from "react";

/**
 * Notification item in the queue.
 */
export interface Notification {
  id: string;
  type: "success" | "error" | "warning" | "info";
  title: string;
  message?: string;
  duration?: number; // milliseconds, 0 = indefinite
  action?: {
    label: string;
    onClick: () => void;
  };
}

/**
 * App-wide state management.
 *
 * Manages:
 * - Current page/navigation state
 * - Global notifications
 * - Backend connection status
 * - Application lifecycle
 */
export interface AppStore {
  // Navigation
  currentPage: string;
  setCurrentPage: (page: string) => void;

  // Notifications
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, "id">) => string;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;

  // Backend status
  backendConnected: boolean;
  backendReady: boolean;
  setBackendConnected: (connected: boolean) => void;
  setBackendReady: (ready: boolean) => void;

  // Application state
  appReady: boolean;
  setAppReady: (ready: boolean) => void;
}

const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

export const useAppStore = create<AppStore>((set) => ({
  // Navigation
  currentPage: "dashboard",
  setCurrentPage: (page: string) => set({ currentPage: page }),

  // Notifications
  notifications: [],
  addNotification: (notification: Omit<Notification, "id">) => {
    const id = generateId();
    set((state) => ({
      notifications: [...state.notifications, { ...notification, id }],
    }));
    return id;
  },
  removeNotification: (id: string) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),
  clearNotifications: () => set({ notifications: [] }),

  // Backend status
  backendConnected: false,
  backendReady: false,
  setBackendConnected: (connected: boolean) => set({ backendConnected: connected }),
  setBackendReady: (ready: boolean) => set({ backendReady: ready }),

  // Application state
  appReady: false,
  setAppReady: (ready: boolean) => set({ appReady: ready }),
}));
