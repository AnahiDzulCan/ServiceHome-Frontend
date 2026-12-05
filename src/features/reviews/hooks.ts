import { useCallback } from 'react';
import { useRemote } from '../../hooks/useRemote';
import { fetchReceivedReviews } from './api';
import type { ReceivedReview } from './types';

export function useReceivedReviews(technicianId: string) {
  const fetcher = useCallback(() => fetchReceivedReviews(technicianId), [technicianId]);
  const { data, loading } = useRemote<ReceivedReview[]>(fetcher, []);
  return { reviews: data, loading };
}
