import { Button } from 'antd';
import { StarFilled } from '@ant-design/icons';
import { fullName, initials } from '../../../utils/format';
import type { TechnicianResult } from '../types';
import '../../../styles/components/technician-card.css';

interface Props {
  technician: TechnicianResult;
  onRequest: (technician: TechnicianResult) => void;
}

// Tarjeta de un resultado de buscar_tecnicos (solo datos públicos)
export default function TechnicianCard({ technician: t, onRequest }: Props) {
  const years = t.experiencia_anios;

  return (
    <article className="technician-card">
      <div className="technician-card-header">
        <span className="technician-card-avatar">{initials(t)}</span>
        <div className="technician-card-info">
          <h3 className="technician-card-name">{fullName(t)}</h3>
          <span className="technician-card-meta">
            {t.total_calificaciones > 0 ? (
              <>
                <StarFilled className="technician-card-star" />
                {t.promedio_calificacion.toFixed(1)} ({t.total_calificaciones})
              </>
            ) : (
              'Nuevo en ServiceHome'
            )}
            {' · '}
            {years} {years === 1 ? 'año' : 'años'} de experiencia
          </span>
        </div>
      </div>

      {t.descripcion && <p className="technician-card-description">{t.descripcion}</p>}

      <Button type="primary" size="large" block onClick={() => onRequest(t)}>
        Solicitar
      </Button>
    </article>
  );
}
