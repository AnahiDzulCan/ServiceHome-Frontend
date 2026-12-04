import { createContext, useContext } from 'react';
import type { Session } from '@supabase/supabase-js';
import type { CurrentUser } from '../../types/user';

export interface AuthState {
  session: Session | null;
  user: CurrentUser | null;
  // true mientras se lee la sesión o se cargan rol y perfil
  loading: boolean;
  // Vuelve a cargar rol/perfil (p. ej. después de enviar la verificación)
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthState | null>(null);

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
