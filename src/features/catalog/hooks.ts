import { useEffect, useMemo, useState } from 'react';
import { message } from 'antd';
import { fetchActiveCategories, fetchActiveZones } from './api';
import type { CategoryOption, Zone } from './types';
import { buildZoneTree } from './zoneTree';

// Carga una lista una sola vez al montar (avisa si falla)
function useList<T>(fetcher: () => Promise<{ data: T[]; error: string | null }>) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetcher().then(({ data, error }) => {
      if (cancelled) return;
      if (error) message.error(error);
      setItems(data);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [fetcher]);

  return { items, loading };
}

// Zonas activas en lista y en árbol (para TreeSelect)
export function useZones() {
  const { items: zones, loading } = useList<Zone>(fetchActiveZones);
  const tree = useMemo(() => buildZoneTree(zones), [zones]);
  return { zones, tree, loading };
}

export function useCategories() {
  const { items: categories, loading } = useList<CategoryOption>(fetchActiveCategories);
  return { categories, loading };
}
