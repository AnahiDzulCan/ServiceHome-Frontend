import { supabase } from '../../lib/supabase';
import type { Zone } from './types';

// Zonas activas. Sin sesión, RLS ya devuelve solo las activas; con sesión filtramos igual.
export async function fetchActiveZones(): Promise<{ data: Zone[]; error: string | null }> {
  const { data, error } = await supabase
    .from('zones')
    .select('id, nombre, zona_padre_id')
    .eq('activa', true)
    .order('nombre');
  return { data: data ?? [], error: error?.message ?? null };
}
