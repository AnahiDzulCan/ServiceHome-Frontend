import { supabase } from '../../lib/supabase';
import type { UserRow } from './types';

// Todos los perfiles (RLS: el admin ve todos). El correo no está en profiles: vive en auth.users.
export async function fetchUsers(): Promise<{ data: UserRow[]; error: string | null }> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, nombre, apellidos, rol, telefono, activo, created_at')
    .order('created_at', { ascending: false });
  return { data: data ?? [], error: error?.message ?? null };
}

/**
 * Activa o desactiva una cuenta. Desactivar a un técnico cancela sus solicitudes
 * pendientes, aceptadas y en proceso (la base avisa a los clientes). La base no deja
 * que el admin se desactive a sí mismo.
 */
export async function setUserActive(userId: string, activo: boolean): Promise<string | null> {
  const { error } = await supabase.rpc('admin_set_usuario_activo', {
    p_usuario: userId,
    p_activo: activo,
  });
  return error?.message ?? null;
}
