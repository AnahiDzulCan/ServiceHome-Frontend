import { useCallback } from 'react';
import { useRemote } from '../../hooks/useRemote';
import { useLiveVersion } from '../notifications/hooks';
import { fetchMyRequests, fetchRequestDetail, searchTechnicians, type RequestDetail } from './api';
import type { RequestRow, TechnicianResult } from './types';

const noResults = async () => ({ data: [] as TechnicianResult[], error: null });

// Búsqueda de técnicos; sin categoría o zona no consulta nada
export function useTechnicianSearch(categoriaId: number | null, zonaId: number | null) {
  const fetcher = useCallback(
    () => (categoriaId && zonaId ? searchTechnicians(categoriaId, zonaId) : noResults()),
    [categoriaId, zonaId],
  );
  const { data, loading } = useRemote<TechnicianResult[]>(fetcher, []);
  return { technicians: data, loading };
}

// Lista y detalle se actualizan solos cuando llega una notificación en vivo
// (cada cambio de estado de una solicitud notifica a la otra parte)

export function useMyRequests() {
  const live = useLiveVersion();
  const { data, loading, reload } = useRemote<RequestRow[]>(fetchMyRequests, [], live);
  return { requests: data, loading, reload };
}

export function useRequestDetail(id: string, viewer: 'cliente' | 'tecnico') {
  const live = useLiveVersion();
  const fetcher = useCallback(() => fetchRequestDetail(id, viewer), [id, viewer]);
  const { data, loading, reload } = useRemote<RequestDetail | null>(fetcher, null, live);
  return { detail: data, loading, reload };
}
