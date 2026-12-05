import { Button, Empty, Segmented, Skeleton } from 'antd';
import { useNavigate, useSearchParams } from 'react-router-dom';
import RequestCard from '../components/RequestCard';
import { REQUEST_TABS, type Viewer } from '../constants';
import { useMyRequests } from '../hooks';
import type { RequestRow } from '../types';
import '../../../styles/components/page.css';
import '../../../styles/components/request-card.css';

const COPY: Record<Viewer, { subtitle: string; empty: string }> = {
  cliente: {
    subtitle: 'Sigue el estado de los servicios que has pedido.',
    empty: 'No tienes solicitudes en esta sección',
  },
  tecnico: {
    subtitle: 'Acepta, inicia y cierra los servicios que te solicitan.',
    empty: 'No tienes solicitudes en esta sección',
  },
};

const time = (iso: string | null) => (iso ? new Date(iso).getTime() : 0);

// Activas: la cita más próxima primero. Historial: lo último que cambió primero.
const sortFor = (isHistory: boolean) => (a: RequestRow, b: RequestRow) =>
  isHistory
    ? time(b.updated_at) - time(a.updated_at)
    : time(a.fecha_programada) - time(b.fecha_programada);

// /cliente/solicitudes y /tecnico/solicitudes (?ver=<pestaña>)
export default function MyRequests({ viewer }: { viewer: Viewer }) {
  const tabs = REQUEST_TABS[viewer];
  const [params, setParams] = useSearchParams();
  const current = tabs.find((t) => t.key === params.get('ver')) ?? tabs[0];
  const { requests, loading } = useMyRequests();
  const navigate = useNavigate();

  const inTab = (tab: (typeof tabs)[number]) =>
    requests.filter((r) => r.estado !== null && tab.statuses.includes(r.estado));
  const visible = inTab(current).sort(sortFor(current.key === 'historial'));

  return (
    <div className="page is-narrow">
      <header>
        <h1 className="page-title">Mis solicitudes</h1>
        <p className="page-subtitle">{COPY[viewer].subtitle}</p>
      </header>

      <Segmented<string>
        options={tabs.map((t) => {
          const count = inTab(t).length;
          // El historial no lleva contador: crece sin límite y no requiere acción
          return { value: t.key, label: t.key !== 'historial' && count > 0 ? `${t.label} (${count})` : t.label };
        })}
        value={current.key}
        onChange={(v) => setParams(v === tabs[0].key ? {} : { ver: v }, { replace: true })}
        block
      />

      {loading ? (
        <Skeleton active avatar paragraph={{ rows: 2 }} />
      ) : visible.length === 0 ? (
        <div className="surface-card">
          <Empty description={COPY[viewer].empty}>
            {viewer === 'cliente' && current.key === 'activas' && (
              <Button type="primary" onClick={() => navigate('/cliente/inicio')}>
                Explorar servicios
              </Button>
            )}
          </Empty>
        </div>
      ) : (
        <ul className="request-list">
          {visible.map((r) => (
            <li key={r.id}>
              <RequestCard
                request={r}
                counterpart={
                  viewer === 'cliente'
                    ? r.tecnico_nombre ?? 'Técnico no disponible'
                    : r.cliente_nombre ?? 'Cliente'
                }
                onOpen={(id) => navigate(`/${viewer}/solicitudes/${id}`)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
