import type { Tables } from '../../types/supabase';

// Valores permitidos por el check de technician_documents.tipo
export type DocumentType = 'identificacion' | 'comprobante_domicilio' | 'certificacion' | 'otro';

export type TechnicianDocument = Pick<
  Tables<'technician_documents'>,
  'id' | 'tipo' | 'nombre_archivo' | 'storage_path' | 'created_at'
>;
