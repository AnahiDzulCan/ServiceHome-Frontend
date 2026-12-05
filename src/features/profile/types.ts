import type { Tables } from '../../types/supabase';

export interface MyProfile {
  profile: Pick<Tables<'profiles'>, 'nombre' | 'apellidos' | 'telefono' | 'direccion' | 'zona_id'>;
  // Solo técnicos
  technician: {
    descripcion: string | null;
    experiencia_anios: number;
    categorias: string[]; // solo lectura: las asigna el admin
    zonas: string[];
  } | null;
}

export interface ProfileChanges {
  nombre: string;
  apellidos: string;
  telefono?: string | null;
  direccion?: string | null;
  zona_id?: number | null;
  technician?: { descripcion?: string | null; experiencia_anios: number };
}
