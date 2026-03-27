'use client';

import { useState, useEffect } from 'react';
import type { MealRecord } from '@/types/meal';

const STORAGE_KEY = 'kondate_meal_history';

export function useMealHistory() {
  const [history, setHistory] = useState<MealRecord[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setHistory(JSON.parse(raw) as MealRecord[]);
    } catch {
      // corrupted data は無視
    }
  }, []);

  const save = (record: Omit<MealRecord, 'savedAt'>) => {
    const newRecord: MealRecord = { ...record, savedAt: new Date().toISOString() };
    setHistory((prev) => {
      const filtered = prev.filter((r) => r.date !== record.date);
      const next = [...filtered, newRecord].sort((a, b) => a.date.localeCompare(b.date));
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* quota */ }
      return next;
    });
  };

  const remove = (date: string) => {
    setHistory((prev) => {
      const next = prev.filter((r) => r.date !== date);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* quota */ }
      return next;
    });
  };

  const getByDate = (date: string) => history.find((r) => r.date === date);

  return { history, save, remove, getByDate };
}
