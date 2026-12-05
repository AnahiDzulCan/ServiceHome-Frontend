import type { Tables } from '../../types/supabase';

export type UserRow = Pick<
  Tables<'profiles'>,
  'id' | 'nombre' | 'apellidos' | 'rol' | 'telefono' | 'activo' | 'created_at'
>;
