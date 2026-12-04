import type { ReactNode } from 'react';

export interface NavItem {
  key: string; // ruta, por ejemplo /cliente/solicitudes
  label: string;
  icon: ReactNode;
}
