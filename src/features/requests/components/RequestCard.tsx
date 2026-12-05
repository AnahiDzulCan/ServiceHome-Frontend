import { CalendarOutlined, RightOutlined, UserOutlined } from '@ant-design/icons';
import { renderCategoryIcon } from '../../catalog/categoryIcons';
import { formatDateTime } from '../../../utils/format';
import type { RequestRow } from '../types';
import RequestStatusTag from './RequestStatusTag';
import '../../../styles/components/request-card.css';

interface Props {
  request: RequestRow;
  // Con quién es la solicitud: el técnico (vista del cliente) o el cliente (vista del técnico)
  counterpart: string;
  onOpen: (id: string) => void;
}

// Fila clickeable de una lista de solicitudes
export default function RequestCard({ request: r, counterpart, onOpen }: Props) {
  if (!r.id) return null;
  const id = r.id;

  return (
    <button type="button" className="request-card" onClick={() => onOpen(id)}>
      <span className="request-card-icon">
        {renderCategoryIcon(r.categoria ?? '', { size: 22, strokeWidth: 2 })}
      </span>
      <span className="request-card-info">
        <span className="request-card-title">
          {r.categoria}
          {r.estado && <RequestStatusTag status={r.estado} />}
        </span>
        <span className="request-card-meta">
          <UserOutlined /> {counterpart}
        </span>
        {r.fecha_programada && (
          <span className="request-card-meta">
            <CalendarOutlined /> {formatDateTime(r.fecha_programada)}
          </span>
        )}
      </span>
      <RightOutlined className="request-card-arrow" />
    </button>
  );
}
