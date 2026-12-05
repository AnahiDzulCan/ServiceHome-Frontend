import { Suspense } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import BottomNav from '../components/navigation/BottomNav';
import Sidebar from '../components/navigation/Sidebar';
import PageLoader from '../components/ui/PageLoader';
import { useAuth } from '../features/auth/hooks';
import NotificationsProvider from '../features/notifications/components/NotificationsProvider';
import { useNotifications } from '../features/notifications/hooks';
import { fullName, initials } from '../utils/format';
import { getNavItems, roleLabel } from '../utils/navigation';
import '../styles/components/navigation.css';

// Layout de las pantallas con sesión. Los guards de rutas garantizan que `user` existe.
// Las notificaciones viven aquí para que el contador del menú y las pantallas compartan estado.
export default function PanelLayout() {
  return (
    <NotificationsProvider>
      <PanelShell />
    </NotificationsProvider>
  );
}

function PanelShell() {
  const { user, signOut } = useAuth();
  const { unread } = useNotifications();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  if (!user) return null;

  // Contador de no leídas sobre "Notificaciones"
  const items = getNavItems(user).map((i) =>
    i.key.endsWith('/notificaciones') ? { ...i, badge: unread } : i,
  );
  // Activo también en subrutas: /cliente/solicitudes/123 marca "Mis solicitudes"
  const activeKey =
    items.find((i) => pathname === i.key || pathname.startsWith(`${i.key}/`))?.key ?? '';

  const { technician } = user;
  const detail = technician
    ? technician.total_calificaciones > 0
      ? technician.promedio_calificacion.toFixed(1)
      : 'Sin calificación'
    : roleLabel[user.role];

  return (
    <div className="app-shell">
      <Sidebar
        items={items}
        activeKey={activeKey}
        onSelect={navigate}
        user={{
          initials: initials(user.profile),
          name: fullName(user.profile),
          detail,
          showStar: technician !== null && technician.total_calificaciones > 0,
        }}
        onSignOut={() => void signOut()}
      />
      <main className="app-main">
        <Suspense fallback={<PageLoader inline />}>
          <Outlet />
        </Suspense>
      </main>
      <BottomNav items={items} activeKey={activeKey} onSelect={navigate} />
    </div>
  );
}
