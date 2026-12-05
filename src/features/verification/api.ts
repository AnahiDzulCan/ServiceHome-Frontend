import { supabase } from '../../lib/supabase';
import type { Enums } from '../../types/supabase';
import { ALLOWED_MIME_TYPES, DOCUMENTS_BUCKET } from './constants';
import type { DocumentType, TechnicianDocument } from './types';

// ───────────── Técnico ─────────────

export async function fetchMyDocuments(
  technicianId: string,
): Promise<{ data: TechnicianDocument[]; error: string | null }> {
  const { data, error } = await supabase
    .from('technician_documents')
    .select('id, tipo, nombre_archivo, storage_path, created_at')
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

// URL temporal (5 min) para ver un documento del bucket privado
export async function getDocumentUrl(storagePath: string): Promise<{ url: string | null; error: string | null }> {
  const { data, error } = await supabase.storage
    .from(DOCUMENTS_BUCKET)
    .createSignedUrl(storagePath, 300);
  return { url: data?.signedUrl ?? null, error: error?.message ?? null };
}

// ───────────── Admin ─────────────

const PROFILE_FK = 'profiles!technician_profiles_profile_id_rol_fkey';

export type TechnicianFilter = 'en_revision' | 'verificado' | 'rechazado' | 'todos';

/**
 * Lista de técnicos para la pantalla de verificaciones.
 * - en_revision (bandeja): pendientes que ya enviaron documentación, el más antiguo primero.
 * - verificado / rechazado / todos: ordenados por nombre (en el cliente, porque el nombre
 *   viene de la tabla relacionada `profiles`).
 */
export async function fetchTechnicians(filter: TechnicianFilter) {
  let query = supabase
    .from('technician_profiles')
    .select(
      `profile_id, experiencia_anios, verificacion, verificacion_solicitada_at, rechazado_at,
       promedio_calificacion, total_calificaciones,
       profile:${PROFILE_FK}(nombre, apellidos, telefono),
       documentos:technician_documents(count)`,
    );

  if (filter === 'en_revision') {
    query = query
      .eq('verificacion', 'pendiente')
      .not('verificacion_solicitada_at', 'is', null)
      .order('verificacion_solicitada_at', { ascending: true });
  } else if (filter !== 'todos') {
    query = query.eq('verificacion', filter);
  }

  const { data, error } = await query;
  const rows = data ?? [];
  if (filter !== 'en_revision') {
    const name = (r: (typeof rows)[number]) =>
      `${r.profile?.nombre ?? ''} ${r.profile?.apellidos ?? ''}`.trim();
    rows.sort((a, b) => name(a).localeCompare(name(b), 'es'));
  }
  return { data: rows, error: error?.message ?? null };
}

export type TechnicianListItem = Awaited<ReturnType<typeof fetchTechnicians>>['data'][number];

// Todo lo que el admin necesita para revisar a un técnico
export async function fetchTechnicianReview(technicianId: string) {
  const [tech, docs, cats, zones] = await Promise.all([
    supabase
      .from('technician_profiles')
      .select(
        `profile_id, experiencia_anios, descripcion, verificacion, motivo_rechazo, rechazado_at,
         verificacion_solicitada_at,
         profile:${PROFILE_FK}(nombre, apellidos, telefono, direccion, activo, created_at,
           zona:zones(nombre))`,
      )
      .eq('profile_id', technicianId)
      .maybeSingle(),
    fetchMyDocuments(technicianId),
    supabase.from('technician_categories').select('categoria_id').eq('tecnico_id', technicianId),
    supabase.from('technician_zones').select('zona_id').eq('tecnico_id', technicianId),
  ]);

  const error = tech.error?.message ?? docs.error ?? cats.error?.message ?? zones.error?.message ?? null;
  return {
    data: tech.data
      ? {
          technician: tech.data,
          documents: docs.data,
          categoryIds: (cats.data ?? []).map((c) => c.categoria_id),
          zoneIds: (zones.data ?? []).map((z) => z.zona_id),
        }
      : null,
    error,
  };
}

export type TechnicianReview = NonNullable<Awaited<ReturnType<typeof fetchTechnicianReview>>['data']>;

// Aplica la diferencia entre lo asignado y lo nuevo (insert de lo que falta, delete de lo que sobra)
export async function saveAssignments(
  technicianId: string,
  current: { categoryIds: number[]; zoneIds: number[] },
  next: { categoryIds: number[]; zoneIds: number[] },
): Promise<string | null> {
  const added = (a: number[], b: number[]) => b.filter((id) => !a.includes(id));

  const addCats = added(current.categoryIds, next.categoryIds);
  const delCats = added(next.categoryIds, current.categoryIds);
  const addZones = added(current.zoneIds, next.zoneIds);
  const delZones = added(next.zoneIds, current.zoneIds);

  const ops = [
    addCats.length &&
      supabase
        .from('technician_categories')
        .insert(addCats.map((categoria_id) => ({ tecnico_id: technicianId, categoria_id }))),
    delCats.length &&
      supabase
        .from('technician_categories')
        .delete()
        .eq('tecnico_id', technicianId)
        .in('categoria_id', delCats),
    addZones.length &&
      supabase
        .from('technician_zones')
        .insert(addZones.map((zona_id) => ({ tecnico_id: technicianId, zona_id }))),
    delZones.length &&
      supabase.from('technician_zones').delete().eq('tecnico_id', technicianId).in('zona_id', delZones),
  ].filter((op) => op !== 0);

  const results = await Promise.all(ops);
  return results.find((r) => r.error)?.error?.message ?? null;
}

// La base valida: verificar exige documento + especialidad + zona; rechazar exige motivo 10–500
export async function setVerification(
  technicianId: string,
  estado: Enums<'verification_status'>,
  motivo?: string,
): Promise<string | null> {
  const { error } = await supabase.rpc('admin_verificar_tecnico', {
    p_tecnico: technicianId,
    p_estado: estado,
    p_motivo: motivo,
  });
  return error?.message ?? null;
}
