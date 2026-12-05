import { useRemote } from '../../hooks/useRemote';
import { fetchUsers } from './api';
import type { UserRow } from './types';

export function useUsers() {
  const { data, loading, reload } = useRemote<UserRow[]>(fetchUsers, []);
  return { users: data, loading, reload };
}
