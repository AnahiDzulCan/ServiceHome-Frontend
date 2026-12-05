import type { Tables } from '../../types/supabase';

export type ReceivedReview = Pick<
  Tables<'reviews'>,
  'id' | 'solicitud_id' | 'calificacion' | 'comentario' | 'created_at'
> & {
  categoria: string | null;
  cliente_nombre: string | null;
};
