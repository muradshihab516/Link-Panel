/**
 * Theme Context - Manages 5 theme options with persistence.
 */
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type ThemeName = 'dark' | 'royal-gold' | 'royal-pink' | 'royal-green' | 'royal-blue';

export interface ThemeOption {
  id: ThemeName;
  label: string;
  emoji: string;
}

export const THEMES: ThemeOption[] = [
  { id: 'dark', label: 'Dark Mode', emoji: '🌑' },
  { id: 'royal-gold', label: 'Royal Gold', emoji: '👑' },
  { id: 'royal-pink', label: 'Royal Pink', emoji: '🌸' },
  { id: 'royal-green', label: 'Royal Green', emoji: '🌿' },
  { id: 'royal-blue', label: 'Royal Blue', emoji: '💎' },
];

interface ThemeContextType {
  theme: ThemeName;
  setTheme: (t: ThemeName) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'dark',
  setTheme: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeName>(() => {
    const saved = localStorage.getItem('slb_theme');
    return (saved as ThemeName) || 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('slb_theme', theme);
  }, [theme]);

  const setTheme = (t: ThemeName) => setThemeState(t);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
