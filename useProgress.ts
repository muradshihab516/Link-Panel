/**
 * useProgress - LocalStorage persistence hook for member progress.
 * Tracks current link index, batch, and user name across refreshes.
 */
import { useState, useEffect, useCallback } from 'react';

const PROGRESS_KEY = 'slb_progress';

interface ProgressState {
  userName: string;
  batchId: string;
  currentIndex: number;
  startedAt: string;
}

export function useProgress() {
  const [progress, setProgressState] = useState<ProgressState | null>(() => {
    try {
      const saved = localStorage.getItem(PROGRESS_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Persist to localStorage whenever progress changes
  useEffect(() => {
    if (progress) {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    }
  }, [progress]);

  const startSession = useCallback((userName: string, batchId: string) => {
    const newProgress: ProgressState = {
      userName,
      batchId,
      currentIndex: 0,
      startedAt: new Date().toISOString(),
    };
    setProgressState(newProgress);
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(newProgress));
  }, []);

  const updateIndex = useCallback((index: number) => {
    setProgressState(prev => {
      if (!prev) return prev;
      const updated = { ...prev, currentIndex: index };
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearSession = useCallback(() => {
    setProgressState(null);
    localStorage.removeItem(PROGRESS_KEY);
  }, []);

  return {
    progress,
    startSession,
    updateIndex,
    clearSession,
  };
}
