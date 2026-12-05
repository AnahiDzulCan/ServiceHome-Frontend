import type { Database, Tables } from '../../types/supabase';

// Fila de rpc('admin_facturas_revision'). Los tipos generados no marcan como null
// mano_obra_max, tecnico ni justificacion_mano_obra, pero pueden venir vacíos.
type RawReviewRow = Database['public']['Functions']['admin_facturas_revision']['Returns'][number];
export type InvoiceReviewRow = Omit<RawReviewRow, 'mano_obra_max' | 'tecnico' | 'justificacion_mano_obra'> & {
  mano_obra_max: number | null;
  tecnico: string | null;
  justificacion_mano_obra: string | null;
};

export type InvoiceItem = Pick<
  Tables<'invoice_items'>,
  'id' | 'descripcion' | 'cantidad' | 'unidad' | 'precio_unitario' | 'importe'
>;

export type Invoice = Pick<
  Tables<'invoices'>,
  | 'id'
  | 'mano_obra'
  | 'total_materiales'
  | 'total'
  | 'excede_referencia'
  | 'justificacion_mano_obra'
  | 'notas'
  | 'created_at'
> & { items: InvoiceItem[] };
