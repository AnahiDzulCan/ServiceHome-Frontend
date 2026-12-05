import {
  AppstoreOutlined,
  BarChartOutlined,
  BellOutlined,
  EnvironmentOutlined,
  FileTextOutlined,
  HomeOutlined,
  ProfileOutlined,
  SafetyCertificateOutlined,
  StarOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons';
import type { NavItem } from '../types/navigation';
import type { CurrentUser, Role } from '../types/user';

// Rutas según docs/flows.md
const menus = {
  cliente: [
    { key: '/cliente/inicio', label: 'Inicio', icon: <HomeOutlined /> },
    { key: '/cliente/solicitudes', label: 'Mis solicitudes', icon: <ProfileOutlined /> },
    { key: '/cliente/notificaciones', label: 'Notificaciones', icon: <BellOutlined /> },
    { key: '/cliente/perfil', label: 'Perfil', icon: <UserOutlined /> },
  ],
  tecnico: [
    { key: '/tecnico/inicio', label: 'Inicio', icon: <HomeOutlined /> },
    { key: '/tecnico/solicitudes', label: 'Mis solicitudes', icon: <ProfileOutlined /> },
    { key: '/tecnico/resenas', label: 'Reseñas', icon: <StarOutlined /> },
    { key: '/tecnico/notificaciones', label: 'Notificaciones', icon: <BellOutlined /> },
    { key: '/tecnico/perfil', label: 'Perfil', icon: <UserOutlined /> },
  ],
  // Técnico aún sin verificar: verificarse, ver avisos (p. ej. rechazo) y editar su perfil
  tecnicoSinVerificar: [
    { key: '/tecnico/verificacion', label: 'Verificación', icon: <SafetyCertificateOutlined /> },
    { key: '/tecnico/notificaciones', label: 'Notificaciones', icon: <BellOutlined /> },
    { key: '/tecnico/perfil', label: 'Perfil', icon: <UserOutlined /> },
  ],
  admin: [
    { key: '/admin/inicio', label: 'Inicio', icon: <HomeOutlined /> },
    { key: '/admin/verificaciones', label: 'Verificaciones', icon: <SafetyCertificateOutlined /> },
    { key: '/admin/notificaciones', label: 'Notificaciones', icon: <BellOutlined /> },
    { key: '/admin/usuarios', label: 'Usuarios', icon: <TeamOutlined /> },
    { key: '/admin/facturas', label: 'Facturas', icon: <FileTextOutlined /> },
    { key: '/admin/reportes', label: 'Reportes', icon: <BarChartOutlined /> },
    { key: '/admin/categorias', label: 'Categorías', icon: <AppstoreOutlined /> },
    { key: '/admin/zonas', label: 'Zonas', icon: <EnvironmentOutlined /> },
    { key: '/admin/perfil', label: 'Perfil', icon: <UserOutlined /> },
  ],
} satisfies Record<string, NavItem[]>;

export function getNavItems(user: CurrentUser): NavItem[] {
  if (user.role === 'tecnico' && user.technician?.verificacion !== 'verificado') {
    return menus.tecnicoSinVerificar;
  }
  return menus[user.role];
}

export const roleLabel: Record<Role, string> = {
  cliente: 'Cliente',
  tecnico: 'Técnico',
  admin: 'Administrador',
};
