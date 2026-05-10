import { Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import { applyTheme, getStoredTheme, type ThemeMode } from '../lib/theme';

export function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeMode>(() => getStoredTheme());

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    applyTheme(nextTheme);
  };

  const Icon = theme === 'dark' ? Moon : Sun;

  return (
    <button type="button" className="icon-button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
      <Icon size={17} aria-hidden="true" />
    </button>
  );
}
