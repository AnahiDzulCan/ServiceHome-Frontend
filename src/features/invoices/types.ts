import type { Tables } from '../../types/supabase';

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
