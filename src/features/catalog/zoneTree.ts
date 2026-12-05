import type { Zone, ZoneNode } from './types';

// Arma el árbol de zonas, ordenado por nombre en cada nivel. Si el padre de una zona no
// viene en la lista (p. ej. está inactivo), la zona se muestra como raíz para no perderla.
export function buildZoneTree(zones: Zone[]): ZoneNode[] {
  const nodes = new Map<number, ZoneNode>(
    zones.map((z) => [z.id, { key: z.id, value: z.id, title: z.nombre, children: [] }]),
  );
  const roots: ZoneNode[] = [];

  for (const z of zones) {
    const node = nodes.get(z.id)!;
    const parent = z.zona_padre_id != null ? nodes.get(z.zona_padre_id) : undefined;
    if (parent) parent.children.push(node);
    else roots.push(node);
  }

  const sort = (list: ZoneNode[]) => {
    list.sort((a, b) => a.title.localeCompare(b.title, 'es'));
    list.forEach((n) => sort(n.children));
  };
  sort(roots);
  return roots;
}

// Ids de una zona y todas sus subzonas (no pueden ser su zona padre: crearía un ciclo)
export function descendantIds(zones: Zone[], rootId: number): Set<number> {
  const result = new Set<number>([rootId]);
  let added = true;
  while (added) {
    added = false;
    for (const z of zones) {
      if (z.zona_padre_id != null && result.has(z.zona_padre_id) && !result.has(z.id)) {
        result.add(z.id);
        added = true;
      }
    }
  }
  return result;
}
