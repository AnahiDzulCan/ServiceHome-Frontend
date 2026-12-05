import type { PostgrestError } from '@supabase/supabase-js';
import { supabase } from '../../lib/supabase';
import type { Category, CategoryFull, CategoryInput, Zone, ZoneFull, ZoneInput } from './types';

// Zonas activas. Sin sesión, RLS ya devuelve solo las activas; con sesión filtramos igual.
export async function fetchActiveZones(): Promise<{ data: Zone[]; error: string | null }> {
  const { data, error } = await supabase
    .from('zones')
    .select('id, nombre, zona_padre_id')
    .eq('activa', true)
    .order('nombre');
  return { data: data ?? [], error: error?.message ?? null };
}

// Categorías activas (solo estas se pueden asignar a un técnico o solicitar)
export async function fetchActiveCategories(): Promise<{ data: Category[]; error: string | null }> {
  const { data, error } = await supabase
    .from('service_categories')
    .select('id, nombre, descripcion')
    .eq('activa', true)
    .order('nombre');
  return { data: data ?? [], error: error?.message ?? null };
}

// ───────────── Admin (RLS: escribir solo si is_admin) ─────────────

// Postgres responde en inglés a las restricciones; las traducimos según el caso
function translate(error: PostgrestError, what: 'categoría' | 'zona'): string {
  switch (error.code) {
    case '23505': // UNIQUE (nombre) de service_categories
      return `Ya existe una ${what} con ese nombre`;
    case '23503': // llave foránea: alguien la usa
      return `No se puede eliminar: hay solicitudes, técnicos, usuarios o subzonas que usan esta ${what}. Desactívala en su lugar.`;
    case '23514': // check (nombre vacío, tope negativo, zona padre de sí misma)
      return 'Revisa los datos: algún valor no es válido';
    default:
      return error.message; // p. ej. el trigger de zonas ya responde en español
  }
}

export async function fetchAllCategories(): Promise<{ data: CategoryFull[]; error: string | null }> {
  const { data, error } = await supabase
    .from('service_categories')
    .select('id, nombre, descripcion, activa, mano_obra_max')
    .order('nombre');
  return { data: data ?? [], error: error?.message ?? null };
}

// Crea (sin id) o actualiza una categoría
export async function saveCategory(id: number | null, input: CategoryInput): Promise<string | null> {
  const values = {
    nombre: input.nombre.trim(),
    descripcion: input.descripcion?.trim() || null,
    mano_obra_max: input.mano_obra_max ?? null,
    activa: input.activa,
  };
  const { error } = id
    ? await supabase.from('service_categories').update(values).eq('id', id)
    : await supabase.from('service_categories').insert(values);
  return error ? translate(error, 'categoría') : null;
}

export async function deleteCategory(id: number): Promise<string | null> {
  const { error } = await supabase.from('service_categories').delete().eq('id', id);
  return error ? translate(error, 'categoría') : null;
}

export async function fetchAllZones(): Promise<{ data: ZoneFull[]; error: string | null }> {
  const { data, error } = await supabase
    .from('zones')
    .select('id, nombre, zona_padre_id, activa')
    .order('nombre');
  return { data: data ?? [], error: error?.message ?? null };
}

// Crea (sin id) o actualiza una zona. El trigger validate_zone_parent impide ciclos.
export async function saveZone(id: number | null, input: ZoneInput): Promise<string | null> {
  const values = {
    nombre: input.nombre.trim(),
    zona_padre_id: input.zona_padre_id ?? null,
    activa: input.activa,
  };
  const { error } = id
    ? await supabase.from('zones').update(values).eq('id', id)
    : await supabase.from('zones').insert(values);
  return error ? translate(error, 'zona') : null;
}

export async function deleteZone(id: number): Promise<string | null> {
  const { error } = await supabase.from('zones').delete().eq('id', id);
  return error ? translate(error, 'zona') : null;
}
