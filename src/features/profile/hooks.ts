import { useCallback } from 'react';
import { useRemote } from '../../hooks/useRemote';
import { fetchMyProfile } from './api';
import type { MyProfile } from './types';

export function useMyProfile(userId: string, isTechnician: boolean) {
  const fetcher = useCallback(() => fetchMyProfile(userId, isTechnician), [userId, isTechnician]);
  const { data, loading, reload } = useRemote<MyProfile | null>(fetcher, null);
  return { myProfile: data, loading, reload };
}
