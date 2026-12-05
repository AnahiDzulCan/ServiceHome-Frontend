import { useCallback, useEffect, useState } from 'react';
import { message } from 'antd';
import { fetchMyDocuments } from './api';
import type { TechnicianDocument } from './types';

// Documentos del técnico con sesión; `reload` después de subir uno
export function useMyDocuments(technicianId: string) {
  const [documents, setDocuments] = useState<TechnicianDocument[]>([]);
  const [loading, setLoading] = useState(true);

  const apply = useCallback(({ data, error }: Awaited<ReturnType<typeof fetchMyDocuments>>) => {
    if (error) message.error(error);
    setDocuments(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchMyDocuments(technicianId).then((result) => {
      if (!cancelled) apply(result);
    });
    return () => {
      cancelled = true;
    };
  }, [technicianId, apply]);

  const reload = useCallback(
    async () => apply(await fetchMyDocuments(technicianId)),
    [technicianId, apply],
  );

  return { documents, loading, reload };
}
