import { useCallback } from 'react';
import { useRemote } from '../../hooks/useRemote';
import { fetchCloseContext, type CloseContext } from './api';

export function useCloseContext(requestId: string) {
  const fetcher = useCallback(() => fetchCloseContext(requestId), [requestId]);
  const { data, loading } = useRemote<CloseContext | null>(fetcher, null);
  return { context: data, loading };
}
