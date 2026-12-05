import { useCallback } from 'react';
import { useRemote } from '../../hooks/useRemote';
import { fetchAdminSummary, fetchRanking, fetchReports, type Reports } from './api';
import type { AdminSummary, DateRange, RankingRow } from './types';

export function useAdminSummary() {
  const { data, loading } = useRemote<(AdminSummary & { reviewQueue: number }) | null>(
    fetchAdminSummary,
    null,
  );
  return { summary: data, loading };
}

export function useRanking(limit: number) {
  const fetcher = useCallback(() => fetchRanking(limit), [limit]);
  const { data, loading } = useRemote<RankingRow[]>(fetcher, []);
  return { ranking: data, loading };
}

const emptyReports: Reports = { services: [], zones: [], ranking: [] };

export function useReports(range: DateRange) {
  const { desde, hasta } = range;
  const fetcher = useCallback(() => fetchReports({ desde, hasta }), [desde, hasta]);
  const { data, loading } = useRemote<Reports>(fetcher, emptyReports);
  return { reports: data, loading };
}
