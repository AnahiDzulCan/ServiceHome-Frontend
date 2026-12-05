import { supabase } from '../../lib/supabase';
import type { ReceivedReview } from './types';

/**
 * El cliente califica una solicitud finalizada. El trigger validate_review revisa el estado
 * y que sea su solicitud, y fija tecnico_id (el que mandamos se ignora). Después
 * refresh_technician_rating recalcula el promedio del técnico.
 */
export async function createReview(input: {
  requestId: string;
  clienteId: string;
  tecnicoId: string;
  calificacion: number;
  comentario?: string;
}): Promise<string | null> {
  const { error } = await supabase.from('reviews').insert({
    solicitud_id: input.requestId,
    cliente_id: input.clienteId,
    tecnico_id: input.tecnicoId,
    calificacion: input.calificacion,
    comentario: input.comentario?.trim() || null,
  });
  if (!error) return null;
  // solicitud_id es único: Postgres responde en inglés ("duplicate key…")
  if (error.code === '23505') return 'Ya calificaste este servicio';
  return error.message;
}

/**
 * Reseñas que recibió un técnico, las más recientes primero, con la categoría y el
 * nombre del cliente de cada solicitud (de v_solicitudes, que respeta RLS).
 */
export async function fetchReceivedReviews(
  technicianId: string,
): Promise<{ data: ReceivedReview[]; error: string | null }> {
  const [reviews, requests] = await Promise.all([
    supabase
      .from('reviews')
      .select('id, solicitud_id, calificacion, comentario, created_at')
      .eq('tecnico_id', technicianId)
      .order('created_at', { ascending: false }),
    supabase
      .from('v_solicitudes')
      .select('id, categoria, cliente_nombre')
      .eq('tecnico_id', technicianId)
      .not('calificacion', 'is', null),
  ]);

  const error = reviews.error?.message ?? requests.error?.message ?? null;
  const byRequest = new Map((requests.data ?? []).map((r) => [r.id, r]));
  const data = (reviews.data ?? []).map((rv) => {
    const req = byRequest.get(rv.solicitud_id);
    return {
      ...rv,
      categoria: req?.categoria ?? null,
      cliente_nombre: req?.cliente_nombre ?? null,
    };
  });
  return { data, error };
}
