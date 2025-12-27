import { useEffect } from 'react';
import { useSettingsStore } from '../stores/useSettingsStore';

/**
 * Hook to manage theme with automatic system preference detection
 */
export function useTheme() {
  const { theme, autoTheme, setTheme } = useSettingsStore();

  useEffect(() => {
    if (!autoTheme) return;

    // Detect system theme preference
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleChange = (e: MediaQueryListEvent | MediaQueryList) => {
      const prefersDark = e.matches;
      setTheme(prefersDark ? 'standard' : 'light');
    };

    // Set initial theme based on system preference
    handleChange(mediaQuery);

    // Listen for changes
    mediaQuery.addEventListener('change', handleChange);

    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, [autoTheme, setTheme]);

  return { theme, autoTheme };
}
