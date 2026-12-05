import { Empty, Segmented, Skeleton, Tag } from 'antd';
import { FileTextOutlined, RightOutlined, StarFilled } from '@ant-design/icons';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { formatDateTime, fullName, initials } from '../../../utils/format';
import type { TechnicianFilter, TechnicianListItem } from '../api';
import { VERIFICATION_STATUS } from '../constants';
import { useTechnicians } from '../hooks';
import '../../../styles/components/page.css';
import '../../../styles/pages/admin-verification.css';

const FILTERS: { value: TechnicianFilter; label: string }[] = [
  { value: 'en_revision', label: 'En revisión' },
  { value: 'verificado', label: 'Verificados' },
  { value: 'rechazado', label: 'Rechazados' },
  { value: 'todos', label: 'Todos' },
];

const EMPTY_TEXT: Record<TechnicianFilter, string> = {
  en_revision: 'No hay técnicos esperando revisión',
  verificado: 'Aún no hay técnicos verificados',
  rechazado: 'No hay técnicos rechazados',
  todos: 'Aún no hay técnicos registrados',
};

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function statusOf(t: TechnicianListItem) {
  if (t.verificacion !== 'pendiente') return VERIFICATION_STATUS[t.verificacion];
  return VERIFICATION_STATUS[t.verificacion_solicitada_at ? 'en_revision' : 'pendiente'];
}

// Primera línea de detalle según el estado del técnico
function summaryOf(t: TechnicianListItem) {
  if (t.verificacion === 'verificado') {
    return t.total_calificaciones > 0 ? (
      <>
        <StarFilled className="verification-inbox-star" /> {t.promedio_calificacion.toFixed(1)} (
        {plural(t.total_calificaciones, 'reseña', 'reseñas')})
      </>
    ) : (
      'Sin reseñas todavía'
    );
  }
  if (t.verificacion === 'rechazado' && t.rechazado_at) {
    return `Rechazado el ${formatDateTime(t.rechazado_at)}`;
  }
  if (t.verificacion_solicitada_at) {
    return `Enviado el ${formatDateTime(t.verificacion_solicitada_at)}${t.rechazado_at ? ' · reenvío tras rechazo' : ''}`;
  }
  return 'Aún no envía su documentación';
}

// /admin/verificaciones?filtro=… — por defecto, la bandeja de técnicos en revisión
export default function AdminVerificationInbox() {
  const [params, setParams] = useSearchParams();
  const raw = params.get('filtro');
  const filter: TechnicianFilter = FILTERS.some((f) => f.value === raw)
    ? (raw as TechnicianFilter)
    : 'en_revision';
  const { technicians, loading } = useTechnicians(filter);
  const navigate = useNavigate();

  const changeFilter = (value: TechnicianFilter) =>
    setParams(value === 'en_revision' ? {} : { filtro: value }, { replace: true });

  return (
    <div className="page is-narrow">
      <header>
        <h1 className="page-title">Verificaciones</h1>
        <p className="page-subtitle">
          Revisa la documentación de los técnicos y administra su verificación.
        </p>
      </header>

      <Segmented<TechnicianFilter>
        className="verification-filter"
        options={FILTERS}
        value={filter}
        onChange={changeFilter}
        block
      />

      {loading ? (
        <Skeleton active avatar paragraph={{ rows: 2 }} />
      ) : technicians.length === 0 ? (
        <div className="surface-card">
          <Empty description={EMPTY_TEXT[filter]} />
        </div>
      ) : (
        <ul className="verification-inbox">
          {technicians.map((t) => {
            const profile = t.profile ?? { nombre: '', apellidos: '', telefono: null };
            const docs = t.documentos[0]?.count ?? 0;
            const status = statusOf(t);
            return (
              <li key={t.profile_id}>
                <button
                  type="button"
                  className="verification-inbox-item"
                  // El filtro viaja en el state para que "← Verificaciones" regrese a la misma lista
                  onClick={() =>
                    navigate(`/admin/verificaciones/${t.profile_id}`, {
                      state: { from: `?${params.toString()}` },
                    })
                  }
                >
                  <span className="verification-inbox-avatar">{initials(profile)}</span>
                  <span className="verification-inbox-info">
                    <span className="verification-inbox-name">
                      {fullName(profile) || 'Sin nombre'}
                      {filter !== 'en_revision' && <Tag color={status.color}>{status.label}</Tag>}
                    </span>
                    <span className="verification-inbox-meta">{summaryOf(t)}</span>
                    <span className="verification-inbox-meta">
                      <FileTextOutlined /> {plural(docs, 'documento', 'documentos')} ·{' '}
                      {plural(t.experiencia_anios, 'año', 'años')} de experiencia
                    </span>
                  </span>
                  <RightOutlined className="verification-inbox-arrow" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
