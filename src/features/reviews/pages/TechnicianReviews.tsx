import { Empty, Rate, Skeleton } from 'antd';
import { useAuth } from '../../auth/hooks';
import { formatDateTime } from '../../../utils/format';
import { useReceivedReviews } from '../hooks';
import '../../../styles/components/page.css';
import '../../../styles/components/review.css';

// /tecnico/resenas — el promedio se calcula de la lista (la base lo guarda igual en technician_profiles)
export default function TechnicianReviews() {
  const { user } = useAuth();
  const { reviews, loading } = useReceivedReviews(user!.profile.id);

  const count = reviews.length;
  const average = count ? reviews.reduce((sum, r) => sum + r.calificacion, 0) / count : 0;

  return (
    <div className="page is-narrow">
      <header>
        <h1 className="page-title">Mis reseñas</h1>
        <p className="page-subtitle">Lo que opinan los clientes de tus servicios.</p>
      </header>

      {loading ? (
        <Skeleton active paragraph={{ rows: 4 }} />
      ) : count === 0 ? (
        <div className="surface-card">
          <Empty description="Aún no tienes reseñas. Aparecerán cuando los clientes califiquen tus servicios finalizados." />
        </div>
      ) : (
        <>
          <section className="surface-card review-overview">
            <span className="review-overview-score">{average.toFixed(1)}</span>
            <div className="review-overview-info">
              <Rate disabled allowHalf value={Math.round(average * 2) / 2} />
              <span>
                {count} {count === 1 ? 'reseña' : 'reseñas'}
              </span>
            </div>
          </section>

          <ul className="review-list">
            {reviews.map((r) => (
              <li key={r.id} className="review-item">
                <div className="review-stars">
                  <Rate disabled value={r.calificacion} />
                </div>
                <p className="review-item-meta">
                  {r.categoria ?? 'Servicio'} · {r.cliente_nombre ?? 'Cliente'} ·{' '}
                  {formatDateTime(r.created_at)}
                </p>
                {r.comentario && <p className="review-comment">“{r.comentario}”</p>}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
