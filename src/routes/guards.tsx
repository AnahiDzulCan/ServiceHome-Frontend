import { Navigate, Outlet, useLocation } from 'react-router-dom';
import PageLoader from '../components/ui/PageLoader';
import { useAuth } from '../features/auth/authContext';
import type { Role } from '../types/user';
import { homePath } from './paths';

// "/" → inicio del rol o login
export function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  return <Navigate to={user ? homePath(user) : '/login'} replace />;
}

// Login, registro, recuperar: si ya hay sesión, manda al inicio (o a la página que pidió antes)
export function PublicOnly() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageLoader />;
  if (user) {
    const from = (location.state as { from?: string } | null)?.from;
    const target = from?.startsWith(`/${user.role}/`) ? from : homePath(user);
    return <Navigate to={target} replace />;
  }
  return <Outlet />;
}

// Grupo de rutas de un rol: exige sesión y ese rol
export function RequireRole({ role }: { role: Role }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (user.role !== role) return <Navigate to={homePath(user)} replace />;
  return <Outlet />;
}

// Pantallas del técnico que solo tienen sentido ya verificado
export function RequireVerifiedTechnician() {
  const { user } = useAuth();
  if (user?.technician?.verificacion !== 'verificado') {
    return <Navigate to="/tecnico/verificacion" replace />;
  }
  return <Outlet />;
}
