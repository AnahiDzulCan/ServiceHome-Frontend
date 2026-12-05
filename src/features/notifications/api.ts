import { supabase } from '../../lib/supabase';
import type { AppNotification } from './types';

// Cuántas se muestran en la pantalla de notificaciones (las más recientes)
export const NOTIFICATIONS_LIMIT = 50;

const COLUMNS = 'id, solicitud_id, mensaje, leida, created_at';

// Las notificaciones las crean triggers; RLS solo devuelve las del usuario con sesión
export async function fetchNotifications(): Promise<{
  data: { items: AppNotification[]; unread: number };
  error: string | null;
}> {
  const [list, unread] = await Promise.all([
    supabase
      .from('notifications')
      .select(COLUMNS)
      .order('created_at', { ascending: false })
      .limit(NOTIFICATIONS_LIMIT),
    supabase
      .from('notifications')
      .select('id', { count: 'exact', head: true })
      .eq('leida', false),
  ]);
  return {
    data: { items: list.data ?? [], unread: unread.count ?? 0 },
    error: list.error?.message ?? unread.error?.message ?? null,
  };
}

// Solo se puede actualizar la columna `leida`
export async function markAsRead(id: number): Promise<string | null> {
  const { error } = await supabase.from('notifications').update({ leida: true }).eq('id', id);
  return error?.message ?? null;
}

export async function markAllAsRead(): Promise<string | null> {
  const { error } = await supabase.from('notifications').update({ leida: true }).eq('leida', false);
  return error?.message ?? null;
}

/**
 * Escucha en vivo (Supabase Realtime) las notificaciones nuevas del usuario.
 * La tabla ya está en la publicación `supabase_realtime`; RLS también aplica aquí.
 * Devuelve la función para dejar de escuchar.
 */
export function subscribeToNotifications(
  userId: string,
  onInsert: (notification: AppNotification) => void,
): () => void {
  const channel = supabase
    .channel(`notifications:${userId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'notifications', filter: `usuario_id=eq.${userId}` },
      (payload) => onInsert(payload.new as AppNotification),
    )
    .subscribe();
  return () => {
    void supabase.removeChannel(channel);
  };
}
