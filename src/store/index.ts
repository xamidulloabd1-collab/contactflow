import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppState, Locale, Theme } from '@/types';

interface AppStore extends AppState {
  setLocale: (locale: Locale) => void;
  setTheme: (theme: Theme) => void;
  toggleSidebar: () => void;
  setInitialized: (v: boolean) => void;
  reset: () => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      locale: 'uz',
      theme: 'light',
      sidebarCollapsed: false,
      currentWorkspaceId: 'default',
      initialized: false,

      setLocale: (locale) => set({ locale }),
      setTheme: (theme) => set({ theme }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setInitialized: (v) => set({ initialized: v }),
      reset: () =>
        set({
          locale: 'uz',
          theme: 'light',
          sidebarCollapsed: false,
          currentWorkspaceId: 'default',
          initialized: false,
        }),
    }),
    { name: 'contractflow-app-store' }
  )
);
