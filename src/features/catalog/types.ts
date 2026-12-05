import type { Tables } from '../../types/supabase';

// Categoría activa tal como la usan las pantallas (inicio, búsqueda, asignación del admin)
export type Category = Pick<Tables<'service_categories'>, 'id' | 'nombre' | 'descripcion'>;

export type Zone = Pick<Tables<'zones'>, 'id' | 'nombre' | 'zona_padre_id'>;

// Nodo para TreeSelect / Tree de antd
export interface ZoneNode {
  value: number;
  title: string;
  children: ZoneNode[];
}
