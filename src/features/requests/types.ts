import type { Database, Enums, Tables } from '../../types/supabase';

export type RequestStatus = Enums<'request_status'>;

// Fila de la vista v_solicitudes (respeta RLS: cada quien ve solo lo suyo)
export type RequestRow = Tables<'v_solicitudes'>;

// Resultado de rpc('buscar_tecnicos')
export type TechnicianResult = Database['public']['Functions']['buscar_tecnicos']['Returns'][number];

export interface NewRequest {
  clienteId: string;
  tecnicoId: string;
  categoriaId: number;
  zonaId: number;
  descripcion: string;
  direccion: string;
  fechaProgramada: string; // ISO
}
