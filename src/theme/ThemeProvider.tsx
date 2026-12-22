import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { THEME_STORAGE_KEY } from './themeScript';

export type Theme = 'light' | 'dark';

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

// The theme lives outside React (localStorage, else the system preference) and is read with
// useSyncExternalStore. Server rendering and hydration use the server snapshot ('light'), so
// the HTML always matches; React then re-renders with the stored theme straight after
// hydration. Reading localStorage during render instead caused hydration mismatches in SSR
// apps (the server can't see it).

const listeners = new Set<() => void>();
// Used only when localStorage can't be written (privacy mode), so toggling still works.
let unsaved: Theme | null = null;

const readTheme = (): Theme => {
  if (unsaved) return unsaved;
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // localStorage unavailable: fall through to the system preference
  }
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const writeTheme = (theme: Theme) => {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    unsaved = null;
  } catch {
    unsaved = theme;
  }
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  // Another tab changed the theme.
  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY) listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
};

const getServerSnapshot = (): Theme => 'light';

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const theme = useSyncExternalStore(subscribe, readTheme, getServerSnapshot);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const setTheme = (next: Theme) => writeTheme(next);
  const toggleTheme = () => writeTheme(theme === 'dark' ? 'light' : 'dark');

  return <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
};
