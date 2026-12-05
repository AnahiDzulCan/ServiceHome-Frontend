import { supabase } from '../../lib/supabase';
import type { Role } from '../../types/user';
import { REQUEST_STATUS } from '../requests/constants';
import type { RequestStatus } from '../requests/types';
import type {
  AdminSummary,
  DateRange,
  RankingRow,
  ServicesReportRow,
  ZonesReportRow,
} from './types';

const toNumber = (v: unknown) => (typeof v === 'number' ? v : Number(v ?? 0) || 0);
const asObject = (v: unknown): Record<string, unknown> =>
  v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {};

// Convierte el JSON de admin_resumen() en un objeto con todas las claves (0 si no hay datos)
function parseSummary(raw: unknown): AdminSummary {
  const json = asObject(raw);
  const roles = asObject(json.usuarios_por_rol);
  const statuses = asObject(json.solicitudes_por_estado);
  return {
    usersByRole: {
      cliente: toNumber(roles.cliente),
      tecnico: toNumber(roles.tecnico),
      admin: toNumber(roles.admin),
    } satisfies Record<Role, number>,
    requestsByStatus: Object.fromEntries(
      (Object.keys(REQUEST_STATUS) as RequestStatus[]).map((s) => [s, toNumber(statuses[s])]),
    ) as Record<RequestStatus, number>,
    averageRating: toNumber(json.calificacion_promedio_global),
    generatedAt: typeof json.generado_en === 'string' ? json.generado_en : null,
  };
}

export async function fetchAdminSummary(): Promise<{
  data: (AdminSummary & { reviewQueue: number }) | null;
  error: string | null;
}> {
  const [summary, queue] = await Promise.all([
    supabase.rpc('admin_resumen'),
    // Igual que la bandeja de verificaciones: pendientes que YA enviaron documentos.
    // (admin_resumen.tecnicos_pendientes_verificacion cuenta también a los que no han enviado)
    supabase
      .from('technician_profiles')
      .select('profile_id', { count: 'exact', head: true })
      .eq('verificacion', 'pendiente')
      .not('verificacion_solicitada_at', 'is', null),
  ]);
  const error = summary.error?.message ?? queue.error?.message ?? null;
  if (summary.error) return { data: null, error };
  return { data: { ...parseSummary(summary.data), reviewQueue: queue.count ?? 0 }, error };
}

export async function fetchRanking(limit: number): Promise<{ data: RankingRow[]; error: string | null }> {
  const { data, error } = await supabase.rpc('admin_ranking_tecnicos', { p_limit: limit });
  return { data: data ?? [], error: error?.message ?? null };
}

export interface Reports {
  services: ServicesReportRow[];
  zones: ZonesReportRow[];
  ranking: RankingRow[];
}

// Reportes del periodo (fechas YYYY-MM-DD; sin fechas = todo el historial)
export async function fetchReports(range: DateRange): Promise<{ data: Reports; error: string | null }> {
  const params = { p_desde: range.desde ?? undefined, p_hasta: range.hasta ?? undefined };
  const [services, zones, ranking] = await Promise.all([
    supabase.rpc('admin_reporte_servicios', params),
    supabase.rpc('admin_reporte_zonas', params),
    fetchRanking(10),
  ]);
  return {
    data: { services: services.data ?? [], zones: zones.data ?? [], ranking: ranking.data },
    error: services.error?.message ?? zones.error?.message ?? ranking.error,
  };
}
