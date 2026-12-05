import { Button, Empty, Skeleton } from 'antd';
import {
  BarChartOutlined,
  SafetyCertificateOutlined,
  StarFilled,
  TeamOutlined,
  ToolOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import BarList from '../../../components/ui/BarList';
import StatTile from '../../../components/ui/StatTile';
import { formatDateTime } from '../../../utils/format';
import RequestStatusTag from '../../requests/components/RequestStatusTag';
import { REQUEST_STATUS } from '../../requests/constants';
import type { RequestStatus } from '../../requests/types';
import { useAdminSummary, useRanking } from '../../reports/hooks';
import '../../../styles/components/page.css';
import '../../../styles/components/stat-tile.css';
import '../../../styles/pages/home.css';

const percent = (part: number, total: number) =>
  total > 0 ? `${Math.round((part / total) * 100)} %` : '0 %';

// /admin/inicio: admin_resumen() + los mejores técnicos
export default function AdminHome() {
  const navigate = useNavigate();
  const { summary, loading } = useAdminSummary();
  const { ranking, loading: rankingLoading } = useRanking(5);

  if (loading) {
    return (
      <div className="page">
        <Skeleton active paragraph={{ rows: 8 }} />
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="page">
        <Empty description="No se pudo cargar el resumen" />
      </div>
    );
  }

  // Orden natural del ciclo de vida (no se ordena por cantidad)
  const statuses = Object.keys(REQUEST_STATUS) as RequestStatus[];
  const totalRequests = statuses.reduce((sum, s) => sum + summary.requestsByStatus[s], 0);

  return (
    <div className="page">
      <header>
        <h1 className="page-title">Panel de administración</h1>
        {summary.generatedAt && (
          <p className="page-subtitle">Datos al {formatDateTime(summary.generatedAt)}</p>
        )}
      </header>

      <section className="stat-row" aria-label="Resumen">
        <StatTile
          label="Verificaciones por revisar"
          icon={<SafetyCertificateOutlined />}
          value={summary.reviewQueue}
          hint={summary.reviewQueue ? 'Técnicos esperando revisión' : 'Bandeja al día'}
          onClick={() => navigate('/admin/verificaciones')}
        />
        <StatTile label="Clientes" icon={<TeamOutlined />} value={summary.usersByRole.cliente} />
        <StatTile
          label="Técnicos"
          icon={<ToolOutlined />}
          value={summary.usersByRole.tecnico}
          onClick={() => navigate('/admin/verificaciones?filtro=todos')}
        />
        <StatTile
          label="Calificación promedio"
          icon={<StarFilled />}
          value={summary.averageRating > 0 ? summary.averageRating.toFixed(1) : '—'}
          hint="De todas las reseñas"
        />
      </section>

      <div className="home-columns">
        <section className="surface-card">
          <h2 className="section-title">Solicitudes por estado</h2>
          <p className="hint home-card-hint">{totalRequests} solicitudes en total</p>
          {totalRequests === 0 ? (
            <Empty description="Aún no hay solicitudes" />
          ) : (
            <BarList
              items={statuses.map((s) => ({
                key: s,
                label: <RequestStatusTag status={s} />,
                value: summary.requestsByStatus[s],
                tooltip: `${REQUEST_STATUS[s].label}: ${summary.requestsByStatus[s]} (${percent(summary.requestsByStatus[s], totalRequests)})`,
              }))}
            />
          )}
        </section>

        <section className="surface-card">
          <div className="home-section-header">
            <h2 className="section-title">Mejores técnicos</h2>
            <Button type="link" icon={<BarChartOutlined />} onClick={() => navigate('/admin/reportes')}>
              Reportes
            </Button>
          </div>
          {rankingLoading ? (
            <Skeleton active paragraph={{ rows: 4 }} />
          ) : ranking.length === 0 ? (
            <Empty description="Aún no hay técnicos" />
          ) : (
            <ol className="ranking-list">
              {ranking.map((t, i) => (
                <li key={t.tecnico_id} className="ranking-item">
                  <span className="ranking-position">{i + 1}</span>
                  <span className="ranking-info">
                    <span className="ranking-name">{t.nombre || 'Sin nombre'}</span>
                    <span className="ranking-meta">
                      {t.servicios_finalizados}{' '}
                      {t.servicios_finalizados === 1 ? 'servicio finalizado' : 'servicios finalizados'}
                    </span>
                  </span>
                  <span className="ranking-score">
                    {t.total_calificaciones > 0 ? (
                      <>
                        <StarFilled className="ranking-star" /> {t.promedio.toFixed(1)}
                        <span className="ranking-meta"> ({t.total_calificaciones})</span>
                      </>
                    ) : (
                      <span className="ranking-meta">Sin reseñas</span>
                    )}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
