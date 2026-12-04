import type { Zone, ZoneNode } from './types';

// Arma el árbol de zonas. Si el padre de una zona no viene en la lista (p. ej. está inactivo),
// la zona se muestra como raíz para no perderla.
export function buildZoneTree(zones: Zone[]): ZoneNode[] {
  const nodes = new Map<number, ZoneNode>(
    zones.map((z) => [z.id, { value: z.id, title: z.nombre, children: [] }]),
  );
  const roots: ZoneNode[] = [];

  for (const z of zones) {
    const node = nodes.get(z.id)!;
    const parent = z.zona_padre_id != null ? nodes.get(z.zona_padre_id) : undefined;
    if (parent) parent.children.push(node);
    else roots.push(node);
  }
  return roots;
}
