// Cálculos de la factura igual que en la base: cada valor se redondea a 2 decimales
// y el importe de cada material es round(round(cantidad) * round(precio)).

export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export const lineTotal = (cantidad?: number | null, precio?: number | null) =>
  round2(round2(cantidad ?? 0) * round2(precio ?? 0));

export function invoiceTotals(
  manoObra: number | null | undefined,
  materiales: { cantidad?: number | null; precio_unitario?: number | null }[],
) {
  const labor = round2(manoObra ?? 0);
  const materials = round2(materiales.reduce((sum, m) => sum + lineTotal(m?.cantidad, m?.precio_unitario), 0));
  return { labor, materials, total: round2(labor + materials) };
}
