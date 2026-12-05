import type { Tables } from '../../types/supabase';

export type AppNotification = Pick<
  Tables<'notifications'>,
  'id' | 'solicitud_id' | 'mensaje' | 'leida' | 'created_at'
>;
