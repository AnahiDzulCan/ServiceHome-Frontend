import { supabase } from '../../lib/supabase';
import { ALLOWED_MIME_TYPES, DOCUMENTS_BUCKET } from './constants';
import type { DocumentType, TechnicianDocument } from './types';

export async function fetchMyDocuments(
  technicianId: string,
): Promise<{ data: TechnicianDocument[]; error: string | null }> {
  const { data, error } = await supabase
    .from('technician_documents')
    .select('id, tipo, nombre_archivo, created_at')
    .eq('tecnico_id', technicianId)
    .order('created_at', { ascending: false });
  return { data: data ?? [], error: error?.message ?? null };
}

/**
 * Sube el archivo a Storage y luego lo registra en technician_documents.
 * El orden lo exige la base: la política de insert verifica que el archivo ya exista.
 * Si el insert falla, el archivo queda huérfano (Storage no permite borrarlo desde la app).
 */
export async function uploadDocument(
  technicianId: string,
  file: File,
  tipo: DocumentType,
): Promise<string | null> {
  const ext = ALLOWED_MIME_TYPES[file.type];
  const path = `${technicianId}/${crypto.randomUUID()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(DOCUMENTS_BUCKET)
    .upload(path, file, { upsert: false, contentType: file.type });
  if (uploadError) return `No se pudo subir el archivo: ${uploadError.message}`;

  const { error } = await supabase.from('technician_documents').insert({
    tecnico_id: technicianId,
    tipo,
    nombre_archivo: file.name.trim().slice(0, 200),
    storage_path: path,
  });
  return error?.message ?? null;
}

// Envía la documentación a revisión; la base valida que haya documentos (nuevos si fue rechazado)
export async function requestVerification(): Promise<string | null> {
  const { error } = await supabase.rpc('solicitar_verificacion');
  return error?.message ?? null;
}
