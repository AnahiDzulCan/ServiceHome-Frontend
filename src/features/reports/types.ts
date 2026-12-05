import type { Database } from '../../types/supabase';
import type { Role } from '../../types/user';
import type { RequestStatus } from '../requests/types';

type Fn = Database['public']['Functions'];

// admin_resumen() devuelve JSON; lo normalizamos a este tipo
export interface AdminSummary {
  usersByRole: Record<Role, number>;
  requestsByStatus: Record<RequestStatus, number>;
  averageRating: number;
  generatedAt: string | null;
}

export type ServicesReportRow = Fn['admin_reporte_servicios']['Returns'][number];
export type ZonesReportRow = Fn['admin_reporte_zonas']['Returns'][number];
export type RankingRow = Fn['admin_ranking_tecnicos']['Returns'][number];

export interface DateRange {
  desde: string | null; // YYYY-MM-DD
  hasta: string | null;
}
