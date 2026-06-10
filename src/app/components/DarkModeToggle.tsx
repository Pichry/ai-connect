import { useState, useEffect } from 'react';
import { Moon, Sun } from 'lucide-react';

interface DarkModeToggleProps {
  iconClassName?: string;
}

export function DarkModeToggle({ iconClassName }: DarkModeToggleProps) {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const isDark = localStorage.getItem('darkMode') === 'true';
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem('darkMode', String(newDarkMode));

    if (newDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const iconColorClass = iconClassName ?? (darkMode ? 'text-accent' : 'text-foreground');

  return (
    <button
      onClick={toggleDarkMode}
      className="p-2.5 rounded-lg hover:bg-muted transition-colors"
      aria-label="Toggle dark mode"
    >
      {darkMode ? (
        <Sun className={`w-5 h-5 ${iconColorClass}`} />
      ) : (
        <Moon className={`w-5 h-5 ${iconColorClass}`} />
      )}
    </button>
  );
}
