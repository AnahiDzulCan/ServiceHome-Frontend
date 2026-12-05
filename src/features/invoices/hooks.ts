import { useCallback } from 'react';
import { useRemote } from '../../hooks/useRemote';
import { fetchCloseContext, fetchInvoice, fetchInvoiceReview, type CloseContext } from './api';
import type { Invoice, InvoiceReviewRow } from './types';

// Admin: facturas para revisar (solo las que exceden el tope, o todas)
export function useInvoiceReview(onlyExceeded: boolean) {
  const fetcher = useCallback(() => fetchInvoiceReview(onlyExceeded), [onlyExceeded]);
  const { data, loading } = useRemote<InvoiceReviewRow[]>(fetcher, []);
  return { invoices: data, loading };
}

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
