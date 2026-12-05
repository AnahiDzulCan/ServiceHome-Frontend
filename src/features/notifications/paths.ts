import type { Role } from '../../types/user';
import type { AppNotification } from './types';

// A dónde lleva una notificación al tocarla
export function notificationTarget(role: Role, n: AppNotification): string {
  if (n.solicitud_id) return `/${role}/solicitudes/${n.solicitud_id}`;
  // Sin solicitud: avisos de verificación (al técnico) o documentos enviados (a los admins)
  if (role === 'tecnico') return '/tecnico/verificacion';
  if (role === 'admin') return '/admin/verificaciones';
  return `/${role}/inicio`;
}
