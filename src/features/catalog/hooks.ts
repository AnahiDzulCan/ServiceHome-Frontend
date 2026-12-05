import { useMemo } from 'react';
import { useRemote } from '../../hooks/useRemote';
import { fetchActiveCategories, fetchActiveZones } from './api';
import type { Category, Zone } from './types';
import { buildZoneTree } from './zoneTree';

// Zonas activas en lista y en árbol (para TreeSelect)
export function useZones() {
  const { data: zones, loading } = useRemote<Zone[]>(fetchActiveZones, []);
  const tree = useMemo(() => buildZoneTree(zones), [zones]);
  return { zones, tree, loading };
}

export function useCategories() {
  const { data: categories, loading } = useRemote<Category[]>(fetchActiveCategories, []);
  return { categories, loading };
}
