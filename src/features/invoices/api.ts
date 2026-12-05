import { supabase } from '../../lib/supabase';
import { DEFAULT_UNIT } from './constants';
import type { Invoice, InvoiceReviewRow } from './types';

// Admin: facturas más recientes primero; con `onlyExceeded` solo las que superan el tope
export async function fetchInvoiceReview(
  onlyExceeded: boolean,
): Promise<{ data: InvoiceReviewRow[]; error: string | null }> {
  const { data, error } = await supabase.rpc('admin_facturas_revision', {
    p_solo_excedidas: onlyExceeded,
  });
  return { data: data ?? [], error: error?.message ?? null };
}

// Factura de una solicitud finalizada con sus partidas (la ven el cliente, el técnico y el admin)
export async function fetchInvoice(
  requestId: string,
): Promise<{ data: Invoice | null; error: string | null }> {
  const { data, error } = await supabase
    .from('invoices')
    .select(
      `id, mano_obra, total_materiales, total, excede_referencia, justificacion_mano_obra, notas, created_at,
       items:invoice_items(id, descripcion, cantidad, unidad, precio_unitario, importe)`,
    )
    .eq('solicitud_id', requestId)
    .order('id', { referencedTable: 'invoice_items', ascending: true })
    .maybeSingle();
  return { data: data ?? null, error: error?.message ?? null };
}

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
