import { supabase } from '../../lib/supabase';
import type { CategoryOption, Zone } from './types';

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
export async function fetchActiveCategories(): Promise<{
  data: CategoryOption[];
  error: string | null;
}> {
  const { data, error } = await supabase
    .from('service_categories')
    .select('id, nombre')
    .eq('activa', true)
    .order('nombre');
  return { data: data ?? [], error: error?.message ?? null };
}
