import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { message } from 'antd';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../../../lib/supabase';
import type { CurrentUser } from '../../../types/user';
import { fetchCurrentUser, signOut } from '../api';
import { AuthContext, type AuthState } from '../hooks';

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [user, setUser] = useState<CurrentUser | null>(null);
  // id del usuario para el que ya se cargó `user`
  const [loadedFor, setLoadedFor] = useState<string | null>(null);

  // 1. Sesión: la inicial y sus cambios (login, logout, refresh del token)
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setSessionReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setSessionReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id ?? null;

  // Guarda el resultado de fetchCurrentUser; si no hay datos, avisa y cierra sesión
  const applyResult = useCallback(
    (id: string, { data, error }: Awaited<ReturnType<typeof fetchCurrentUser>>) => {
      if (!data) {
        if (error) message.error(error);
        else message.warning('Tu cuenta está desactivada. Contacta al administrador.');
        void signOut();
      }
      setUser(data);
      setLoadedFor(id);
    },
    [],
  );

  // 2. Rol y perfil: cada vez que cambia el usuario con sesión
  useEffect(() => {
    if (!userId) return;
    let cancelled = false; // evita aplicar una respuesta vieja si el usuario cambió
    fetchCurrentUser(userId).then((result) => {
      if (!cancelled) applyResult(userId, result);
    });
    return () => {
      cancelled = true;
    };
  }, [userId, applyResult]);

  const load = useCallback(
    async (id: string) => applyResult(id, await fetchCurrentUser(id)),
    [applyResult],
  );

  const value = useMemo<AuthState>(() => {
    const ready = userId !== null && loadedFor === userId;
    return {
      session,
      user: ready ? user : null,
      loading: !sessionReady || (userId !== null && !ready),
      refresh: async () => {
        if (userId) await load(userId);
      },
      signOut,
    };
  }, [session, sessionReady, user, userId, loadedFor, load]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
