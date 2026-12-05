import { supabase } from '../../lib/supabase';
import type { MyProfile, ProfileChanges } from './types';

/**
 * Perfil completo del usuario con sesión. Para el técnico incluye su perfil profesional
 * y los nombres de sus especialidades y zonas (las asigna el admin; aquí solo se leen).
 */
export async function fetchMyProfile(
  userId: string,
  isTechnician: boolean,
): Promise<{ data: MyProfile | null; error: string | null }> {
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('nombre, apellidos, telefono, direccion, zona_id')
    .eq('id', userId)
    .maybeSingle();
  if (error) return { data: null, error: error.message };
  if (!profile) return { data: null, error: 'No se encontró tu perfil' };
  if (!isTechnician) return { data: { profile, technician: null }, error: null };

  const [tech, cats, zones] = await Promise.all([
    supabase
      .from('technician_profiles')
      .select('descripcion, experiencia_anios')
      .eq('profile_id', userId)
      .maybeSingle(),
    supabase
      .from('technician_categories')
      .select('categoria:service_categories(nombre)')
      .eq('tecnico_id', userId),
    supabase.from('technician_zones').select('zona:zones(nombre)').eq('tecnico_id', userId),
  ]);
  const techError = tech.error?.message ?? cats.error?.message ?? zones.error?.message ?? null;
  if (techError) return { data: null, error: techError };

  return {
    data: {
      profile,
      technician: {
        descripcion: tech.data?.descripcion ?? null,
        experiencia_anios: tech.data?.experiencia_anios ?? 0,
        categorias: (cats.data ?? []).map((c) => c.categoria?.nombre ?? '').filter(Boolean).sort(),
        zonas: (zones.data ?? []).map((z) => z.zona?.nombre ?? '').filter(Boolean).sort(),
      },
    },
    error: null,
  };
}

/**
 * Guarda solo las columnas permitidas (CLAUDE.md: "Qué puede escribir cada rol").
 * Los opcionales vacíos se guardan como null para poder borrarlos.
 */
export async function saveMyProfile(userId: string, changes: ProfileChanges): Promise<string | null> {
  const nullIfEmpty = (v?: string | null) => v?.trim() || null;

  const tech = changes.technician;
  const [profileResult, techResult] = await Promise.all([
    supabase
      .from('profiles')
      .update({
        nombre: changes.nombre.trim(),
        apellidos: changes.apellidos.trim(),
        telefono: nullIfEmpty(changes.telefono),
        direccion: nullIfEmpty(changes.direccion),
        zona_id: changes.zona_id ?? null,
      })
      .eq('id', userId),
    tech
      ? supabase
          .from('technician_profiles')
          .update({
            descripcion: nullIfEmpty(tech.descripcion),
            experiencia_anios: tech.experiencia_anios,
          })
          .eq('profile_id', userId)
      : Promise.resolve({ error: null }),
  ]);

  const error = profileResult.error ?? techResult.error;
  if (!error) return null;
  // Check de la base (p. ej. teléfono con formato inválido): Postgres responde en inglés
  if (error.code === '23514') return 'Algún dato no tiene un formato válido. Revisa el teléfono.';
  return error.message;
}
