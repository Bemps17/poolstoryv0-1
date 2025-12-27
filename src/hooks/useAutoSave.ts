import { useEffect, useRef } from 'react';
import { useBallsStore } from '../stores/useBallsStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { AUTO_SAVE_INTERVAL } from '../config/constants';
import type { Ball } from '../types';

const STORAGE_KEY = 'poolstory_autosave';

interface AutoSaveData {
  balls: Ball[];
  discipline: string;
  theme: string;
  timestamp: number;
  version: string;
}

export function useAutoSave() {
  const lastSaveRef = useRef<number>(0);
  const { balls } = useBallsStore();
  const { discipline, theme } = useSettingsStore();

  // Save to localStorage periodically
  useEffect(() => {
    const save = () => {
      const now = Date.now();
      if (now - lastSaveRef.current < AUTO_SAVE_INTERVAL) return;

      const data: AutoSaveData = {
        balls,
        discipline,
        theme,
        timestamp: now,
        version: '1.0.0',
      };

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        lastSaveRef.current = now;
      } catch (error) {
        console.warn('Auto-save failed:', error);
      }
    };

    const interval = setInterval(save, AUTO_SAVE_INTERVAL);
    
    // Save on visibility change (user leaving tab)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        save();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Save before unload
    const handleBeforeUnload = () => save();
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [balls, discipline, theme]);

  // Restore on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return;

      const data: AutoSaveData = JSON.parse(saved);
      const age = Date.now() - data.timestamp;

      // Restore if less than 24 hours old
      if (age < 24 * 60 * 60 * 1000 && data.balls?.length > 0) {
        useBallsStore.getState().setBalls(data.balls);
        if (data.discipline) {
          useSettingsStore.getState().setDiscipline(data.discipline as 'pool' | 'snooker' | 'carom');
        }
        if (data.theme) {
          useSettingsStore.getState().setTheme(data.theme as 'standard' | 'tv' | 'classic' | 'neon');
        }
      }
    } catch (error) {
      console.warn('Auto-restore failed:', error);
    }
  }, []);
}
