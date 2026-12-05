import type { Tables } from '../../types/supabase';

export interface Category {
  id: number;
  nombre: string;
  descripcion: string | null;
  activa: boolean;
  mano_obra_max: number | null;
}

export type CategoryOption = Pick<Tables<'service_categories'>, 'id' | 'nombre'>;

export type Zone =Pick<Tables<'zones'>, 'id' | 'nombre' | 'zona_padre_id'>;

// Nodo para TreeSelect / Tree de antd
export interface ZoneNode {
  value: number;
  title: string;
  children: ZoneNode[];
}
