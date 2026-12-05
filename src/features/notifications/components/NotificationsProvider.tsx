import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { message, notification as toast } from 'antd';
import { BellOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/hooks';
import {
  NOTIFICATIONS_LIMIT,
  fetchNotifications,
  markAllAsRead,
  markAsRead,
  subscribeToNotifications,
} from '../api';
import { NotificationsContext, type NotificationsState } from '../hooks';
import { notificationTarget } from '../paths';
import type { AppNotification } from '../types';

/**
 * Estado de notificaciones de la sesión: lista, no leídas y escucha en vivo.
 * Vive en PanelLayout (solo pantallas con sesión).
 */
export default function NotificationsProvider({ children }: { children: ReactNode }) {
  const { user, refresh } = useAuth();
  const navigate = useNavigate();
  const userId = user?.profile.id ?? null;
  const role = user?.role ?? null;

  const [items, setItems] = useState<AppNotification[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);

  // Carga inicial
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetchNotifications().then(({ data, error }) => {
      if (cancelled) return;
      if (error) message.error(error);
      setItems(data.items);
      setUnread(data.unread);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  // Qué hacer cuando llega una notificación en vivo. Va en una ref para que la
  // suscripción no se reinicie cada vez que cambian `refresh`, `navigate` o el rol.
  const onLiveRef = useRef<(n: AppNotification) => void>(() => {});
  useEffect(() => {
    onLiveRef.current = (n) => {
      setItems((prev) => [n, ...prev.filter((p) => p.id !== n.id)].slice(0, NOTIFICATIONS_LIMIT));
      setUnread((u) => u + 1);
      setVersion((v) => v + 1); // las pantallas vuelven a pedir sus datos
      // Avisos de verificación: cambió el estado del técnico (menú y rutas dependen de él)
      if (!n.solicitud_id && role === 'tecnico') void refresh();
      toast.info({
        key: `notif-${n.id}`,
        title: 'Nueva notificación',
        description: n.mensaje,
        icon: <BellOutlined />,
        placement: 'topRight',
        onClick: () => {
          toast.destroy(`notif-${n.id}`);
          if (role) navigate(notificationTarget(role, n));
        },
      });
    };
  }, [role, refresh, navigate]);

  // Suscripción en vivo: una por usuario con sesión
  useEffect(() => {
    if (!userId) return;
    return subscribeToNotifications(userId, (n) => onLiveRef.current(n));
  }, [userId]);

  // Llamar solo con notificaciones no leídas
  const markRead = useCallback(async (id: number) => {
    const error = await markAsRead(id);
    if (error) return void message.error(error);
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, leida: true } : n)));
    setUnread((u) => Math.max(0, u - 1));
  }, []);

  const markAllRead = useCallback(async () => {
    const error = await markAllAsRead();
    if (error) return void message.error(error);
    setItems((prev) => prev.map((n) => ({ ...n, leida: true })));
    setUnread(0);
  }, []);

  const value = useMemo<NotificationsState>(
    () => ({ items, unread, loading, version, markRead, markAllRead }),
    [items, unread, loading, version, markRead, markAllRead],
  );

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}
