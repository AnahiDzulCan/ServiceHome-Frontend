import { useMemo } from 'react';
import { useRemote } from '../../hooks/useRemote';
import { fetchActiveCategories, fetchActiveZones, fetchAllCategories, fetchAllZones } from './api';
import type { Category, CategoryFull, Zone, ZoneFull } from './types';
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

// Admin: todas, incluidas las inactivas
export function useAllCategories() {
  const { data, loading, reload } = useRemote<CategoryFull[]>(fetchAllCategories, []);
  return { categories: data, loading, reload };
}

export function useAllZones() {
  const { data: zones, loading, reload } = useRemote<ZoneFull[]>(fetchAllZones, []);
  const tree = useMemo(() => buildZoneTree(zones), [zones]);
  return { zones, tree, loading, reload };
}
