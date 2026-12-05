import type { RequestStatus } from './types';

// Único mapa de estados de solicitud: etiqueta y color de Tag (CLAUDE.md / docs/ui-style.md)
export const REQUEST_STATUS: Record<RequestStatus, { label: string; color: string }> = {
  pendiente: { label: 'Pendiente', color: 'gold' },
  aceptado: { label: 'Aceptada', color: 'blue' },
  en_proceso: { label: 'En proceso', color: 'processing' },
  finalizado: { label: 'Finalizada', color: 'success' },
  rechazado: { label: 'Rechazada', color: 'error' },
  cancelado: { label: 'Cancelada', color: 'default' },
};

// El cliente solo puede cancelar en estos estados (validate_status_transition)
export const CLIENT_CANCELLABLE: RequestStatus[] = ['pendiente', 'aceptado'];

// Desde estos estados RLS deja al cliente ver teléfono y dirección del técnico
export const CONTACT_VISIBLE: RequestStatus[] = ['aceptado', 'en_proceso', 'finalizado'];

export type Viewer = 'cliente' | 'tecnico';

// Pestañas de "Mis solicitudes" por rol. El técnico separa sus solicitudes activas por etapa.
export const REQUEST_TABS: Record<
  Viewer,
  { key: string; label: string; statuses: RequestStatus[] }[]
> = {
  cliente: [
    { key: 'activas', label: 'Activas', statuses: ['pendiente', 'aceptado', 'en_proceso'] },
    { key: 'historial', label: 'Historial', statuses: ['finalizado', 'rechazado', 'cancelado'] },
  ],
  tecnico: [
    { key: 'pendientes', label: 'Pendientes', statuses: ['pendiente'] },
    { key: 'aceptadas', label: 'Aceptadas', statuses: ['aceptado'] },
    { key: 'en-proceso', label: 'En proceso', statuses: ['en_proceso'] },
    { key: 'historial', label: 'Historial', statuses: ['finalizado', 'rechazado', 'cancelado'] },
  ],
};

// Límites de la base (checks de service_requests)
export const DESCRIPTION_MIN = 10;
export const DESCRIPTION_MAX = 2000;
export const ADDRESS_MIN = 5;
export const ADDRESS_MAX = 250;
