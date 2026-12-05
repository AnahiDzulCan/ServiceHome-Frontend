import type { Tables } from '../../types/supabase';

// Categoría activa tal como la usan las pantallas (inicio, búsqueda, asignación del admin)
export type Category = Pick<Tables<'service_categories'>, 'id' | 'nombre' | 'descripcion'>;

// Admin: categoría completa (incluye inactivas y el tope de mano de obra)
export type CategoryFull = Pick<
  Tables<'service_categories'>,
  'id' | 'nombre' | 'descripcion' | 'activa' | 'mano_obra_max'
>;

export type Zone = Pick<Tables<'zones'>, 'id' | 'nombre' | 'zona_padre_id'>;

// Admin: zona completa (incluye inactivas)
export type ZoneFull = Zone & Pick<Tables<'zones'>, 'activa'>;

// Nodo para TreeSelect (value) y Tree (key) de antd
export interface ZoneNode {
  key: number;
  value: number;
  title: string;
  children: ZoneNode[];
}

export interface CategoryInput {
  nombre: string;
  descripcion?: string | null;
  mano_obra_max?: number | null;
  activa: boolean;
}

export interface ZoneInput {
  nombre: string;
  zona_padre_id?: number | null;
  activa: boolean;
}
