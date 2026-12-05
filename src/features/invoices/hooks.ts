import { useCallback } from 'react';
import { useRemote } from '../../hooks/useRemote';
import { fetchCloseContext, fetchInvoice, type CloseContext } from './api';
import type { Invoice } from './types';

export function useCloseContext(requestId: string) {
  const fetcher = useCallback(() => fetchCloseContext(requestId), [requestId]);
  const { data, loading } = useRemote<CloseContext | null>(fetcher, null);
  return { context: data, loading };
}

export function useInvoice(requestId: string) {
  const fetcher = useCallback(() => fetchInvoice(requestId), [requestId]);
  const { data, loading } = useRemote<Invoice | null>(fetcher, null);
  return { invoice: data, loading };
}
