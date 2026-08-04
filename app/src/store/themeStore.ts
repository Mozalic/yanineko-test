import { create } from 'zustand';

export type ThemeId = 'sticky' | 'notice';

const KEY = 'yanineko.theme.v1';

interface ThemeState {
  theme: ThemeId;
  noticeUnlocked: boolean;
  setTheme: (theme: ThemeId) => void;
  unlockNotice: () => void;
  hydrate: () => void;
}

interface StoredTheme {
  theme: ThemeId;
  noticeUnlocked: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isThemeId(value: unknown): value is ThemeId {
  return value === 'sticky' || value === 'notice';
}

function isStoredTheme(value: unknown): value is StoredTheme {
  return (
    isRecord(value) &&
    isThemeId(value.theme) &&
    typeof value.noticeUnlocked === 'boolean'
  );
}

function persist(state: StoredTheme): void {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: 'sticky',
  noticeUnlocked: false,

  setTheme: (theme) => {
    if (theme === 'notice' && !get().noticeUnlocked) return;

    set({ theme });
    persist({ theme, noticeUnlocked: get().noticeUnlocked });
  },

  unlockNotice: () => {
    set({ noticeUnlocked: true });
    persist({ theme: get().theme, noticeUnlocked: true });
  },

  hydrate: () => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw === null) return;

      const stored: unknown = JSON.parse(raw);
      if (!isStoredTheme(stored)) return;

      if (stored.theme === 'notice' && !stored.noticeUnlocked) {
        set({ theme: 'sticky', noticeUnlocked: false });
        return;
      }

      set({ theme: stored.theme, noticeUnlocked: stored.noticeUnlocked });
    } catch {
      // Keep the current in-memory state when storage is corrupt or unavailable.
    }
  },
}));
