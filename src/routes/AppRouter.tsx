import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import PageLoader from '../components/ui/PageLoader';
import PanelLayout from '../layouts/PanelLayout';
import { PublicOnly, RequireRole, RequireVerifiedTechnician, RootRedirect } from './guards';

// Cada página se descarga solo cuando se visita
const Login = lazy(() => import('../features/auth/pages/Login'));
const RoleSelection = lazy(() => import('../features/auth/pages/RoleSelection'));
const Register = lazy(() => import('../features/auth/pages/Register'));
const ForgotPassword = lazy(() => import('../features/auth/pages/ForgotPassword'));
const ResetPassword = lazy(() => import('../features/auth/pages/ResetPassword'));
const NotFound = lazy(() => import('../components/common/NotFound'));
const ClientHome = lazy(() => import('../features/home/pages/ClientHome'));
const TechnicianVerification = lazy(
  () => import('../features/verification/pages/TechnicianVerification'),
);
const AdminVerificationInbox = lazy(
  () => import('../features/verification/pages/AdminVerificationInbox'),
);
const AdminVerificationReview = lazy(
  () => import('../features/verification/pages/AdminVerificationReview'),
);
const SearchTechnicians = lazy(() => import('../features/requests/pages/SearchTechnicians'));
const MyRequests = lazy(() => import('../features/requests/pages/MyRequests'));
const RequestDetail = lazy(() => import('../features/requests/pages/RequestDetail'));
const CloseService = lazy(() => import('../features/invoices/pages/CloseService'));
const TechnicianReviews = lazy(() => import('../features/reviews/pages/TechnicianReviews'));
const TechnicianHome = lazy(() => import('../features/home/pages/TechnicianHome'));
const AdminHome = lazy(() => import('../features/home/pages/AdminHome'));
const AdminReports = lazy(() => import('../features/reports/pages/AdminReports'));
const Notifications = lazy(() => import('../features/notifications/pages/Notifications'));
const Profile = lazy(() => import('../features/profile/pages/Profile'));
const AdminUsers = lazy(() => import('../features/users/pages/AdminUsers'));
const AdminInvoices = lazy(() => import('../features/invoices/pages/AdminInvoices'));
const AdminCategories = lazy(() => import('../features/catalog/pages/AdminCategories'));
const AdminZones = lazy(() => import('../features/catalog/pages/AdminZones'));

// Rutas según docs/flows.md
export default function AppRouter() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<RootRedirect />} />

        {/* Público: si ya hay sesión, PublicOnly manda al inicio del rol */}
        <Route element={<PublicOnly />}>
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<RoleSelection />} />
          <Route path="/registro/cliente" element={<Register role="cliente" />} />
          <Route path="/registro/tecnico" element={<Register role="tecnico" />} />
          <Route path="/recuperar" element={<ForgotPassword />} />
        </Route>

        {/* Fuera de PublicOnly: el enlace del correo crea una sesión temporal */}
        <Route path="/restablecer" element={<ResetPassword />} />

        {/* Cliente */}
        <Route path="/cliente" element={<RequireRole role="cliente" />}>
          <Route element={<PanelLayout />}>
            <Route index element={<Navigate to="inicio" replace />} />
            <Route path="inicio" element={<ClientHome />} />
            <Route path="buscar" element={<SearchTechnicians />} />
            <Route path="solicitudes" element={<MyRequests viewer="cliente" />} />
            <Route path="solicitudes/:id" element={<RequestDetail viewer="cliente" />} />
            <Route path="notificaciones" element={<Notifications />} />
            <Route path="perfil" element={<Profile />} />
          </Route>
        </Route>

        {/* Técnico */}
        <Route path="/tecnico" element={<RequireRole role="tecnico" />}>
          <Route element={<PanelLayout />}>
            <Route index element={<Navigate to="inicio" replace />} />
            <Route path="verificacion" element={<TechnicianVerification />} />
            {/* Disponible sin verificar: ahí llegan los avisos de verificado / rechazado */}
            <Route path="notificaciones" element={<Notifications />} />
            <Route path="perfil" element={<Profile />} />
            <Route element={<RequireVerifiedTechnician />}>
              <Route path="inicio" element={<TechnicianHome />} />
              <Route path="solicitudes" element={<MyRequests viewer="tecnico" />} />
              <Route path="solicitudes/:id" element={<RequestDetail viewer="tecnico" />} />
              <Route path="solicitudes/:id/cerrar" element={<CloseService />} />
              <Route path="resenas" element={<TechnicianReviews />} />
            </Route>
          </Route>
        </Route>

        {/* Admin */}
        <Route path="/admin" element={<RequireRole role="admin" />}>
          <Route element={<PanelLayout />}>
            <Route index element={<Navigate to="inicio" replace />} />
            <Route path="inicio" element={<AdminHome />} />
            <Route path="verificaciones" element={<AdminVerificationInbox />} />
            <Route path="verificaciones/:id" element={<AdminVerificationReview />} />
            <Route path="notificaciones" element={<Notifications />} />
            <Route path="perfil" element={<Profile />} />
            <Route path="usuarios" element={<AdminUsers />} />
            <Route path="facturas" element={<AdminInvoices />} />
            <Route path="reportes" element={<AdminReports />} />
            <Route path="categorias" element={<AdminCategories />} />
            <Route path="zonas" element={<AdminZones />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
