import { Button, Empty, Skeleton } from 'antd';
import {
  CalendarOutlined,
  CheckCircleOutlined,
  InboxOutlined,
  StarFilled,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';
import StatTile from '../../../components/ui/StatTile';
import { useAuth } from '../../auth/hooks';
import RequestCard from '../../requests/components/RequestCard';
import { useMyRequests } from '../../requests/hooks';
import type { RequestRow } from '../../requests/types';
import '../../../styles/components/page.css';
import '../../../styles/components/request-card.css';
import '../../../styles/components/stat-tile.css';
import '../../../styles/pages/home.css';

const byDate = (a: RequestRow, b: RequestRow) =>
  new Date(a.fecha_programada ?? 0).getTime() - new Date(b.fecha_programada ?? 0).getTime();

// /tecnico/inicio: resumen del día. Todo sale de v_solicitudes (una sola consulta).
export default function TechnicianHome() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { requests, loading } = useMyRequests();

  const pending = requests.filter((r) => r.estado === 'pendiente').sort(byDate);
  const upcoming = requests
    .filter((r) => r.estado === 'aceptado' || r.estado === 'en_proceso')
    .sort(byDate);
  const finished = requests.filter((r) => r.estado === 'finalizado');
  const ratings = finished.map((r) => r.calificacion).filter((c): c is number => c !== null);
  const average = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : null;

  const open = (id: string) => navigate(`/tecnico/solicitudes/${id}`);
  const today = dayjs().format('dddd D [de] MMMM');

  return (
    <div className="page">
      <header>
        <h1 className="page-title">Hola, {user?.profile.nombre || 'técnico'}</h1>
        <p className="page-subtitle home-date">{today}</p>
      </header>

      {loading ? (
        <Skeleton active paragraph={{ rows: 6 }} />
      ) : (
        <>
          <section className="stat-row" aria-label="Resumen">
            <StatTile
              label="Por responder"
              icon={<InboxOutlined />}
              value={pending.length}
              hint={pending.length ? 'Solicitudes nuevas' : 'Estás al día'}
              onClick={() => navigate('/tecnico/solicitudes')}
            />
            <StatTile
              label="Próximas citas"
              icon={<CalendarOutlined />}
              value={upcoming.length}
              hint="Aceptadas o en proceso"
              onClick={() => navigate('/tecnico/solicitudes?ver=aceptadas')}
            />
            <StatTile
              label="Servicios finalizados"
              icon={<CheckCircleOutlined />}
              value={finished.length}
            />
            <StatTile
              label="Calificación"
              icon={<StarFilled />}
              value={average !== null ? average.toFixed(1) : '—'}
              hint={
                ratings.length
                  ? `${ratings.length} ${ratings.length === 1 ? 'reseña' : 'reseñas'}`
                  : 'Aún sin reseñas'
              }
              onClick={() => navigate('/tecnico/resenas')}
            />
          </section>

          <section>
            <div className="home-section-header">
              <h2 className="section-title">Nuevas solicitudes</h2>
              {pending.length > 3 && (
                <Button type="link" onClick={() => navigate('/tecnico/solicitudes')}>
                  Ver todas ({pending.length})
                </Button>
              )}
            </div>
            {pending.length === 0 ? (
              <div className="surface-card">
                <Empty description="No tienes solicitudes por responder" />
              </div>
            ) : (
              <ul className="request-list">
                {pending.slice(0, 3).map((r) => (
                  <li key={r.id}>
                    <RequestCard request={r} counterpart={r.cliente_nombre ?? 'Cliente'} onOpen={open} />
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <div className="home-section-header">
              <h2 className="section-title">Próximas citas</h2>
              {upcoming.length > 5 && (
                <Button type="link" onClick={() => navigate('/tecnico/solicitudes?ver=aceptadas')}>
                  Ver todas ({upcoming.length})
                </Button>
              )}
            </div>
            {upcoming.length === 0 ? (
              <div className="surface-card">
                <Empty description="No tienes citas próximas" />
              </div>
            ) : (
              <ul className="request-list">
                {upcoming.slice(0, 5).map((r) => (
                  <li key={r.id}>
                    <RequestCard request={r} counterpart={r.cliente_nombre ?? 'Cliente'} onOpen={open} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
