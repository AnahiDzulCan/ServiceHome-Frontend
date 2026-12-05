import { createContext, useContext } from 'react';
import type { AppNotification } from './types';

export interface NotificationsState {
  items: AppNotification[];
  unread: number;
  loading: boolean;
  // Sube cada vez que llega una notificación en vivo. Los hooks de datos la usan como
  // dependencia para volver a pedir sus datos (así no hay que recargar la página).
  version: number;
  markRead: (id: number) => Promise<void>; // solo para no leídas
  markAllRead: () => Promise<void>;
}

export const NotificationsContext = createContext<NotificationsState | null>(null);

export function useNotifications(): NotificationsState {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error('useNotifications debe usarse dentro de <NotificationsProvider>');
  return ctx;
}

// Para hooks de otras features: 0 si no hay provider (p. ej. pantallas públicas)
export function useLiveVersion(): number {
  return useContext(NotificationsContext)?.version ?? 0;
}
