import { supabase } from '../../lib/supabase';
import type { CurrentUser } from '../../types/user';

// Supabase Auth responde algunos errores en inglés; los traducimos para la UI
const authErrors: Record<string, string> = {
  'Invalid login credentials': 'Correo o contraseña incorrectos',
  'Email not confirmed': 'Confirma tu correo antes de iniciar sesión',
};

const translate = (msg: string) => authErrors[msg] ?? msg;

export async function signIn(email: string, password: string): Promise<string | null> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return error ? translate(error.message) : null;
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}

/**
 * Carga rol, perfil y (si es técnico) su estado de verificación.
 * `data: null` sin error = usuario desactivado (`my_role()` devuelve null).
 */
export async function fetchCurrentUser(
  userId: string,
): Promise<{ data: CurrentUser | null; error: string | null }> {
  const { data: role, error: roleError } = await supabase.rpc('my_role');
  if (roleError) return { data: null, error: roleError.message };
  if (!role) return { data: null, error: null };

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id, nombre, apellidos, direccion, zona_id')
    .eq('id', userId)
    .maybeSingle();
  if (profileError) return { data: null, error: profileError.message };
  if (!profile) return { data: null, error: 'No se encontró tu perfil' };

  let technician: CurrentUser['technician'] = null;
  if (role === 'tecnico') {
    const { data, error } = await supabase
      .from('technician_profiles')
      .select('verificacion, verificacion_solicitada_at, promedio_calificacion, total_calificaciones')
      .eq('profile_id', userId)
      .maybeSingle();
    if (error) return { data: null, error: error.message };
    technician = data;
  }

  return { data: { role, profile, technician }, error: null };
}
