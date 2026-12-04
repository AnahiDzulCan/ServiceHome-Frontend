import { useEffect, useMemo, useState } from 'react';
import { message } from 'antd';
import { fetchActiveZones } from './api';
import type { Zone } from './types';
import { buildZoneTree } from './zoneTree';

// Zonas activas en lista y en árbol (para TreeSelect)
export function useZones() {
  const [zones, setZones] = useState<Zone[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchActiveZones().then(({ data, error }) => {
      if (cancelled) return;
      if (error) message.error(error);
      setZones(data);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const tree = useMemo(() => buildZoneTree(zones), [zones]);
  return { zones, tree, loading };
}
