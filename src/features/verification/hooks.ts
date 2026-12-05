import { useCallback } from 'react';
import { useRemote } from '../../hooks/useRemote';
import { useLiveVersion } from '../notifications/hooks';
import {
  fetchMyDocuments,
  fetchTechnicianReview,
  fetchTechnicians,
  type TechnicianFilter,
  type TechnicianListItem,
  type TechnicianReview,
} from './api';
import type { TechnicianDocument } from './types';

// Técnico: sus propios documentos
export function useMyDocuments(technicianId: string) {
  const fetcher = useCallback(() => fetchMyDocuments(technicianId), [technicianId]);
  const { data, loading, reload } = useRemote<TechnicianDocument[]>(fetcher, []);
  return { documents: data, loading, reload };
}

// Admin: técnicos según el filtro de la pantalla de verificaciones
export function useTechnicians(filter: TechnicianFilter) {
  // Se actualiza en vivo: los admins reciben una notificación cuando un técnico envía documentos
  const live = useLiveVersion();
  const fetcher = useCallback(() => fetchTechnicians(filter), [filter]);
  const { data, loading } = useRemote<TechnicianListItem[]>(fetcher, [], live);
  return { technicians: data, loading };
}

// Admin: detalle de un técnico para revisar
export function useTechnicianReview(technicianId: string) {
  const fetcher = useCallback(() => fetchTechnicianReview(technicianId), [technicianId]);
  const { data, loading, reload } = useRemote<TechnicianReview | null>(fetcher, null);
  return { review: data, loading, reload };
}
