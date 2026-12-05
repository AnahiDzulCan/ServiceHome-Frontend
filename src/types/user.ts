import type { Enums, Tables } from './supabase';

export type Role = Enums<'user_role'>;

// Datos del usuario con sesión que usan el layout, las rutas y las pantallas
export interface CurrentUser {
  role: Role;
  profile: Pick<Tables<'profiles'>, 'id' | 'nombre' | 'apellidos' | 'direccion' | 'zona_id'>;
  // Solo para técnicos; null en cliente y admin
  technician: Pick<
    Tables<'technician_profiles'>,
    | 'verificacion'
    | 'verificacion_solicitada_at'
    | 'motivo_rechazo'
    | 'rechazado_at'
    | 'promedio_calificacion'
    | 'total_calificaciones'
  > | null;
}
