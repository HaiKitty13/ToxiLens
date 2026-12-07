import { useCallback, useEffect, useState } from 'react';
import { ACTIVE_MODEL } from '@/config/modes';
import type { PredictionResult } from '@/types/api';

export interface HistoryItem {
  text: string;
  result: PredictionResult;
  /** Epoch ms when the prediction was made. */
  createdAt: number;
}

/**
 * Versioned + tied to the served model: if the model (or this format) changes,
 * old cached results are ignored instead of being shown as current predictions.
 */
const STORAGE_KEY = `toxilens-history:v1:${ACTIVE_MODEL.label}`;

/** How many past predictions are kept (and reused without calling the API). */
const MAX_STORED = 20;

function isHistoryItem(value: unknown): value is HistoryItem {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<HistoryItem>;
  const result = item.result as Partial<PredictionResult> | undefined;
  return (
    typeof item.text === 'string' &&
    typeof item.createdAt === 'number' &&
    !!result &&
    (result.label === 'toxic' || result.label === 'non-toxic') &&
    Array.isArray(result.stage1Probabilities) &&
    Array.isArray(result.categories)
  );
}

function readStorage(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isHistoryItem).slice(0, MAX_STORED) : [];
  } catch {
    /* localStorage unavailable or corrupted */
    return [];
  }
}

/** Past predictions persisted in localStorage, newest first, one entry per text. */
export function usePredictionHistory() {
  const [items, setItems] = useState<HistoryItem[]>(readStorage);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* quota exceeded / private mode: keep in memory only */
    }
  }, [items]);

  const add = useCallback((text: string, result: PredictionResult) => {
    setItems((prev) =>
      [{ text, result, createdAt: Date.now() }, ...prev.filter((h) => h.text !== text)].slice(0, MAX_STORED),
    );
  }, []);

  /** Cached result for exactly this (trimmed) text, if it was predicted before. */
  const find = useCallback((text: string) => items.find((h) => h.text === text) ?? null, [items]);

  const clear = useCallback(() => setItems([]), []);

  return { items, add, find, clear };
}
