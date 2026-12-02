"use client";

import { useCallback, useEffect, useState } from "react";
import {
  addWatchlistSymbol,
  deleteWatchlistSymbol,
  fetchWatchlist,
  type WatchlistRecord,
} from "./orbistoneApi";

const STORAGE_KEY = "orbistone-shared-watchlist-v1";

export function useWatchlist() {
  const [items, setItems] = useState<WatchlistRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const cached = typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0 && active) {
            setItems(parsed);
            setLoading(false);
            return;
          }
        }
        const serverItems = await fetchWatchlist();
        if (active) {
          setItems(serverItems);
          if (typeof window !== "undefined") {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(serverItems));
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const addSymbol = useCallback(
    async (symbol: string, name?: string, targetPrice?: number) => {
      const clean = symbol.trim().toUpperCase();
      if (!clean) return;
      if (items.some((i) => i.symbol === clean)) return;
      const created = await addWatchlistSymbol({ symbol: clean, name, targetPrice });
      if (!created) return;
      const next = [created, ...items];
      setItems(next);
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      }
    },
    [items]
  );

  const removeSymbol = useCallback(
    async (symbol: string) => {
      const clean = symbol.trim().toUpperCase();
      await deleteWatchlistSymbol(clean);
      const next = items.filter((i) => i.symbol !== clean);
      setItems(next);
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      }
    },
    [items]
  );

  return { items, loading, addSymbol, removeSymbol };
}
