import type { AuthError } from '@supabase/supabase-js';
import { supabase } from '../../lib/supabase';
import type { CurrentUser } from '../../types/user';
import type { RegisterData } from './types';

// Supabase Auth responde en inglés; traducimos los errores conocidos por su código
const authErrors: Record<string, string> = {
  invalid_credentials: 'Correo o contraseña incorrectos',
  email_not_confirmed: 'Confirma tu correo antes de iniciar sesión',
  user_already_exists: 'Ya existe una cuenta con este correo',
  email_exists: 'Ya existe una cuenta con este correo',
  weak_password: 'La contraseña es muy débil: usa al menos 8 caracteres',
  same_password: 'La nueva contraseña debe ser distinta a la anterior',
  over_email_send_rate_limit: 'Se enviaron demasiados correos. Intenta de nuevo más tarde',
  over_request_rate_limit: 'Demasiados intentos. Espera un momento e intenta de nuevo',
};

const translate = (error: AuthError) =>
  (error.code && authErrors[error.code]) || error.message;

export async function signIn(email: string, password: string): Promise<string | null> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return error ? translate(error) : null;
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}

/**
 * Registro. El trigger `handle_new_user` crea el perfil con las claves de `data`.
 * `needsConfirmation`: true si Supabase exige confirmar el correo (no devuelve sesión).
 */
export async function signUp(
  values: RegisterData,
): Promise<{ error: string | null; needsConfirmation: boolean }> {
  const { email, password, ...data } = values;
  const { data: result, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data },
  });
  if (error) return { error: translate(error), needsConfirmation: false };
  return { error: null, needsConfirmation: !result.session };
}

// Envía el correo con el enlace a /restablecer
export async function sendPasswordReset(email: string): Promise<string | null> {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/restablecer`,
  });
  return error ? translate(error) : null;
}

// Cambia la contraseña del usuario con sesión (la sesión la crea el enlace del correo)
export async function updatePassword(password: string): Promise<string | null> {
  const { error } = await supabase.auth.updateUser({ password });
  return error ? translate(error) : null;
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
      .select(
        'verificacion, verificacion_solicitada_at, motivo_rechazo, rechazado_at, promedio_calificacion, total_calificaciones',
      )
      .eq('profile_id', userId)
      .maybeSingle();
    if (error) return { data: null, error: error.message };
    technician = data;
  }

  return { data: { role, profile, technician }, error: null };
}
