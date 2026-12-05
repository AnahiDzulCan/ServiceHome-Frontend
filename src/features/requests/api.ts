import { supabase } from '../../lib/supabase';
import { CONTACT_VISIBLE } from './constants';
import type { NewRequest, RequestRow, RequestStatus, TechnicianResult } from './types';

// Técnicos verificados que cubren la categoría y la zona, ordenados por calificación
export async function searchTechnicians(
  categoriaId: number,
  zonaId: number,
): Promise<{ data: TechnicianResult[]; error: string | null }> {
  const { data, error } = await supabase.rpc('buscar_tecnicos', {
    p_categoria: categoriaId,
    p_zona: zonaId,
  });
  return { data: data ?? [], error: error?.message ?? null };
}

/**
 * Crea la solicitud (estado `pendiente` por defecto). El trigger validate_new_request
 * valida técnico, categoría, zona, fecha futura y los límites anti-spam; sus mensajes
 * vienen en español y se muestran tal cual.
 */
export async function createRequest(
  req: NewRequest,
): Promise<{ id: string | null; error: string | null }> {
  const { data, error } = await supabase
    .from('service_requests')
    .insert({
      cliente_id: req.clienteId,
      tecnico_id: req.tecnicoId,
      categoria_id: req.categoriaId,
      zona_id: req.zonaId,
      descripcion: req.descripcion,
      direccion_servicio: req.direccion,
      fecha_programada: req.fechaProgramada,
    })
    .select('id')
    .single();
  return { id: data?.id ?? null, error: error?.message ?? null };
}

// Solicitudes del usuario con sesión (cliente o técnico: RLS filtra), las más recientes primero
export async function fetchMyRequests(): Promise<{ data: RequestRow[]; error: string | null }> {
  const { data, error } = await supabase
    .from('v_solicitudes')
    .select('*')
    .order('created_at', { ascending: false });
  return { data: data ?? [], error: error?.message ?? null };
}

export interface RequestDetail {
  request: RequestRow;
  history: { estado: RequestStatus; created_at: string }[];
  // Teléfono del técnico: solo cuando RLS lo permite (aceptado, en proceso, finalizado)
  technicianPhone: string | null;
}

export async function fetchRequestDetail(
  id: string,
): Promise<{ data: RequestDetail | null; error: string | null }> {
  const [req, hist] = await Promise.all([
    supabase.from('v_solicitudes').select('*').eq('id', id).maybeSingle(),
    supabase
      .from('request_status_history')
      .select('estado, created_at')
      .eq('solicitud_id', id)
      .order('created_at', { ascending: true }),
  ]);
  if (req.error || hist.error) {
    return { data: null, error: req.error?.message ?? hist.error?.message ?? null };
  }
  if (!req.data) return { data: null, error: null };

  let technicianPhone: string | null = null;
  const { estado, tecnico_id } = req.data;
  if (estado && tecnico_id && CONTACT_VISIBLE.includes(estado)) {
    const { data } = await supabase
      .from('profiles')
      .select('telefono')
      .eq('id', tecnico_id)
      .maybeSingle();
    technicianPhone = data?.telefono ?? null;
  }

  return { data: { request: req.data, history: hist.data ?? [], technicianPhone }, error: null };
}

// Cambio de estado: solo se puede actualizar la columna `estado`; la base valida la transición
export async function updateRequestStatus(
  id: string,
  estado: RequestStatus,
): Promise<string | null> {
  const { error } = await supabase.from('service_requests').update({ estado }).eq('id', id);
  return error?.message ?? null;
}
