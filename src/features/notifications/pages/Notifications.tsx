import { Button, Empty, Skeleton, Tooltip } from 'antd';
import { BellOutlined, CheckOutlined, RightOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/hooks';
import { formatDateTime, formatRelative } from '../../../utils/format';
import { NOTIFICATIONS_LIMIT } from '../api';
import { useNotifications } from '../hooks';
import { notificationTarget } from '../paths';
import type { AppNotification } from '../types';
import '../../../styles/components/page.css';
import '../../../styles/pages/notifications.css';

// /<rol>/notificaciones
export default function Notifications() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { items, unread, loading, markRead, markAllRead } = useNotifications();

  const open = (n: AppNotification) => {
    if (!n.leida) void markRead(n.id);
    if (user) navigate(notificationTarget(user.role, n));
  };

  return (
    <div className="page is-narrow">
      <header className="notifications-header">
        <div>
          <h1 className="page-title">Notificaciones</h1>
          <p className="page-subtitle">
            {unread > 0 ? `Tienes ${unread} sin leer` : 'Estás al día'}
          </p>
        </div>
        {unread > 0 && (
          <Button icon={<CheckOutlined />} onClick={() => void markAllRead()}>
            Marcar todas como leídas
          </Button>
        )}
      </header>

      {loading ? (
        <Skeleton active paragraph={{ rows: 5 }} />
      ) : items.length === 0 ? (
        <div className="surface-card">
          <Empty
            image={<BellOutlined className="notifications-empty-icon" />}
            description="Aquí verás los avisos de tus solicitudes"
          />
        </div>
      ) : (
        <>
          <ul className="notification-list">
            {items.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  className={`notification-item${n.leida ? '' : ' is-unread'}`}
                  onClick={() => open(n)}
                >
                  <span className="notification-dot" aria-hidden="true" />
                  <span className="notification-info">
                    <span className="notification-message">{n.mensaje}</span>
                    <Tooltip title={formatDateTime(n.created_at)}>
                      <span className="notification-time">{formatRelative(n.created_at)}</span>
                    </Tooltip>
                  </span>
                  {!n.leida && <span className="visually-hidden">No leída</span>}
                  <RightOutlined className="notification-arrow" />
                </button>
              </li>
            ))}
          </ul>
          {items.length >= NOTIFICATIONS_LIMIT && (
            <p className="hint">Se muestran las {NOTIFICATIONS_LIMIT} más recientes.</p>
          )}
        </>
      )}
    </div>
  );
}
