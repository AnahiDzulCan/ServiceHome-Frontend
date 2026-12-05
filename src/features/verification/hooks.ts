import { useCallback, useEffect, useState } from 'react';
import { message } from 'antd';
import {
  fetchMyDocuments,
  fetchTechnicianReview,
  fetchTechnicians,
  type TechnicianFilter,
  type TechnicianListItem,
  type TechnicianReview,
} from './api';
import type { TechnicianDocument } from './types';

/**
 * Carga datos con `fetcher` al montar y cuando cambia; `reload` vuelve a pedirlos.
 * Ignora respuestas viejas si el componente se desmonta o cambia el fetcher.
 */
function useRemote<T>(
  fetcher: () => Promise<{ data: T; error: string | null }>,
  initial: T,
) {
  const [data, setData] = useState<T>(initial);
  const [loading, setLoading] = useState(true);

  const apply = useCallback(({ data: next, error }: { data: T; error: string | null }) => {
    if (error) message.error(error);
    setData(next);
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetcher().then((result) => {
      if (!cancelled) apply(result);
    });
    return () => {
      cancelled = true;
    };
  }, [fetcher, apply]);

  const reload = useCallback(async () => apply(await fetcher()), [fetcher, apply]);
  return { data, loading, reload };
}

// Técnico: sus propios documentos
export function useMyDocuments(technicianId: string) {
  const fetcher = useCallback(() => fetchMyDocuments(technicianId), [technicianId]);
  const { data, loading, reload } = useRemote<TechnicianDocument[]>(fetcher, []);
  return { documents: data, loading, reload };
}

// Admin: técnicos según el filtro de la pantalla de verificaciones
export function useTechnicians(filter: TechnicianFilter) {
  const fetcher = useCallback(() => fetchTechnicians(filter), [filter]);
  const { data, loading } = useRemote<TechnicianListItem[]>(fetcher, []);
  return { technicians: data, loading };
}

// Admin: detalle de un técnico para revisar
export function useTechnicianReview(technicianId: string) {
  const fetcher = useCallback(() => fetchTechnicianReview(technicianId), [technicianId]);
  const { data, loading, reload } = useRemote<TechnicianReview | null>(fetcher, null);
  return { review: data, loading, reload };
}
