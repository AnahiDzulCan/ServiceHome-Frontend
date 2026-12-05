import { Button, Empty, Segmented, Skeleton } from 'antd';
import { useNavigate, useSearchParams } from 'react-router-dom';
import RequestCard from '../components/RequestCard';
import { ACTIVE_STATUSES } from '../constants';
import { useMyRequests } from '../hooks';
import '../../../styles/components/page.css';
import '../../../styles/components/request-card.css';

type View = 'activas' | 'historial';

// /cliente/solicitudes?ver=historial
export default function MyRequests() {
  const [params, setParams] = useSearchParams();
  const view: View = params.get('ver') === 'historial' ? 'historial' : 'activas';
  const { requests, loading } = useMyRequests();
  const navigate = useNavigate();

  const visible = requests.filter((r) => {
    const active = r.estado !== null && ACTIVE_STATUSES.includes(r.estado);
    return view === 'activas' ? active : !active;
  });

  return (
    <div className="page is-narrow">
      <header>
        <h1 className="page-title">Mis solicitudes</h1>
        <p className="page-subtitle">Sigue el estado de los servicios que has pedido.</p>
      </header>

      <Segmented<View>
        options={[
          { value: 'activas', label: 'Activas' },
          { value: 'historial', label: 'Historial' },
        ]}
        value={view}
        onChange={(v) => setParams(v === 'activas' ? {} : { ver: v }, { replace: true })}
        block
      />

      {loading ? (
        <Skeleton active avatar paragraph={{ rows: 2 }} />
      ) : visible.length === 0 ? (
        <div className="surface-card">
          <Empty
            description={
              view === 'activas' ? 'No tienes solicitudes activas' : 'Aún no tienes solicitudes anteriores'
            }
          >
            {view === 'activas' && (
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
                counterpart={r.tecnico_nombre ?? 'Técnico no disponible'}
                onOpen={(id) => navigate(`/cliente/solicitudes/${id}`)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
