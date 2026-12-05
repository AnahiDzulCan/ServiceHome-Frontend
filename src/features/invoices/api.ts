import { supabase } from '../../lib/supabase';
import { DEFAULT_UNIT } from './constants';

// Lo que necesita el formulario de cierre: la solicitud y el tope de mano de obra de su categoría
export async function fetchCloseContext(requestId: string) {
  const { data: request, error } = await supabase
    .from('v_solicitudes')
    .select('id, estado, categoria, categoria_id, cliente_nombre, fecha_programada')
    .eq('id', requestId)
    .maybeSingle();
  if (error) return { data: null, error: error.message };
  if (!request) return { data: null, error: null };

  let manoObraMax: number | null = null;
  if (request.categoria_id !== null) {
    const { data: category, error: catError } = await supabase
      .from('service_categories')
      .select('mano_obra_max')
      .eq('id', request.categoria_id)
      .maybeSingle();
    if (catError) return { data: null, error: catError.message };
    manoObraMax = category?.mano_obra_max ?? null;
  }

  return { data: { request, manoObraMax }, error: null };
}

export type CloseContext = NonNullable<Awaited<ReturnType<typeof fetchCloseContext>>['data']>;

// `type` (no interface) para que sea compatible con el tipo Json de p_materiales
export type MaterialInput = {
  descripcion: string;
  cantidad: number;
  unidad: string;
  precio_unitario: number;
};

/**
 * Crea la factura con sus partidas y marca la solicitud como finalizada.
 * La base valida montos, límites y la justificación si se excede el tope.
 */
export async function closeRequest(input: {
  requestId: string;
  manoObra: number;
  materiales: MaterialInput[];
  justificacion?: string;
  notas?: string;
}): Promise<{ invoiceId: string | null; error: string | null }> {
  const { data, error } = await supabase.rpc('cerrar_solicitud', {
    p_solicitud: input.requestId,
    p_mano_obra: input.manoObra,
    p_materiales: input.materiales.map((m) => ({
      descripcion: m.descripcion.trim(),
      cantidad: m.cantidad,
      unidad: m.unidad.trim() || DEFAULT_UNIT,
      precio_unitario: m.precio_unitario,
    })),
    p_justificacion: input.justificacion?.trim() || undefined,
    p_notas: input.notas?.trim() || undefined,
  });
  return { invoiceId: data ?? null, error: error?.message ?? null };
}
