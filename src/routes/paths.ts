import type { CurrentUser } from '../types/user';

// Pantalla de inicio de cada usuario. El técnico sin verificar va a su verificación.
export function homePath(user: CurrentUser): string {
  switch (user.role) {
    case 'admin':
      return '/admin/inicio';
    case 'cliente':
      return '/cliente/inicio';
    case 'tecnico':
      return user.technician?.verificacion === 'verificado'
        ? '/tecnico/inicio'
        : '/tecnico/verificacion';
  }
}
