"use client";

import { useCallback, useEffect, useState } from "react";
import {
  createLookupOption,
  fetchLookupOptions,
  type LookupEndpoint,
  type LookupItem,
} from "@/services/lookupApi";

export function useLookup(endpoint: LookupEndpoint, debounceMs = 300) {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [items, setItems] = useState<LookupItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadItems = useCallback(
    async (q: string) => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchLookupOptions(endpoint, q);
        setItems(Array.isArray(data) ? data : []);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Failed to load options");
      } finally {
        setLoading(false);
      }
    },
    [endpoint]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      loadItems(searchQuery);
    }, debounceMs);
    return () => clearTimeout(timer);
  }, [searchQuery, debounceMs, loadItems]);

  const addOption = useCallback(
    async (name: string): Promise<LookupItem> => {
      const created = await createLookupOption(endpoint, name);
      await loadItems(searchQuery);
      return created;
    },
    [endpoint, loadItems, searchQuery]
  );

  return {
    items,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    addOption,
  };
}
