import { useCallback, useEffect, useState } from 'react';
import { message } from 'antd';

/**
 * Carga datos con `fetcher` al montar y cada vez que cambia; `reload` vuelve a pedirlos.
 * Muestra el error con message.error e ignora respuestas viejas si el componente
 * se desmonta o cambia el fetcher. El fetcher debe ser estable (useCallback o función
 * de módulo) para no recargar en cada render.
 * `refreshKey`: si cambia, vuelve a pedir los datos sin mostrar el estado de carga
 * (p. ej. la versión de notificaciones en vivo).
 */
export function useRemote<T>(
  fetcher: () => Promise<{ data: T; error: string | null }>,
  initial: T,
  refreshKey: unknown = null,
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
  }, [fetcher, apply, refreshKey]);

  const reload = useCallback(async () => apply(await fetcher()), [fetcher, apply]);
  return { data, loading, reload };
}
