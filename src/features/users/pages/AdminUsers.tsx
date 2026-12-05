import { useState } from 'react';
import { Button, Input, Modal, Segmented, Table, Tag, message } from 'antd';
import { SafetyCertificateOutlined, SearchOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/hooks';
import type { Role } from '../../../types/user';
import { formatDateTime, fullName } from '../../../utils/format';
import { roleLabel } from '../../../utils/navigation';
import { setUserActive } from '../api';
import { useUsers } from '../hooks';
import type { UserRow } from '../types';
import '../../../styles/components/page.css';
import '../../../styles/pages/admin-users.css';

type RoleFilter = 'todos' | Role;
type StatusFilter = 'todos' | 'activos' | 'inactivos';

const ROLE_COLOR: Record<Role, string> = { cliente: 'blue', tecnico: 'purple', admin: 'gold' };

// Sin acentos ni mayúsculas, para que "maria" encuentre "María"
const normalize = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// /admin/usuarios
export default function AdminUsers() {
  const { user: me } = useAuth();
  const navigate = useNavigate();
  const { users, loading, reload } = useUsers();
  const [modal, modalContext] = Modal.useModal();
  const [role, setRole] = useState<RoleFilter>('todos');
  const [status, setStatus] = useState<StatusFilter>('todos');
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const q = normalize(query.trim());
  const visible = users.filter(
    (u) =>
      (role === 'todos' || u.rol === role) &&
      (status === 'todos' || (status === 'activos') === u.activo) &&
      (!q || normalize(`${fullName(u)} ${u.telefono ?? ''}`).includes(q)),
  );

  const apply = async (u: UserRow, activo: boolean) => {
    setBusyId(u.id);
    const error = await setUserActive(u.id, activo);
    setBusyId(null);
    if (error) return message.error(error);
    message.success(activo ? 'Cuenta activada' : 'Cuenta desactivada');
    await reload();
  };

  const toggle = (u: UserRow) => {
    const name = fullName(u) || 'este usuario';
    if (u.activo) {
      modal.confirm({
        title: `¿Desactivar a ${name}?`,
        content:
          u.rol === 'tecnico'
            ? 'No podrá iniciar sesión y dejará de aparecer en las búsquedas. Sus solicitudes pendientes, aceptadas y en proceso se cancelarán y se avisará a los clientes. Reactivarlo no las restaura.'
            : 'No podrá iniciar sesión hasta que vuelvas a activar su cuenta.',
        okText: 'Desactivar',
        okButtonProps: { danger: true },
        cancelText: 'Cancelar',
        onOk: () => apply(u, false),
      });
    } else {
      void apply(u, true);
    }
  };

  const columns = [
    {
      title: 'Nombre',
      key: 'nombre',
      render: (_: unknown, u: UserRow) => (
        <span className="admin-users-name">
          {fullName(u) || 'Sin nombre'}
          {u.id === me?.profile.id && <Tag>Tú</Tag>}
        </span>
      ),
    },
    {
      title: 'Rol',
      dataIndex: 'rol',
      key: 'rol',
      render: (r: Role) => <Tag color={ROLE_COLOR[r]}>{roleLabel[r]}</Tag>,
    },
    { title: 'Teléfono', dataIndex: 'telefono', key: 'tel', render: (t: string | null) => t ?? '—' },
    {
      title: 'Registro',
      dataIndex: 'created_at',
      key: 'created',
      render: (d: string) => formatDateTime(d),
    },
    {
      title: 'Estado',
      dataIndex: 'activo',
      key: 'activo',
      render: (a: boolean) => (a ? <Tag color="success">Activo</Tag> : <Tag>Inactivo</Tag>),
    },
    {
      title: 'Acciones',
      key: 'acciones',
      render: (_: unknown, u: UserRow) => (
        <span className="admin-users-actions">
          {u.rol === 'tecnico' && (
            <Button
              size="small"
              icon={<SafetyCertificateOutlined />}
              onClick={() => navigate(`/admin/verificaciones/${u.id}`)}
            >
              Verificación
            </Button>
          )}
          {u.id !== me?.profile.id && (
            <Button
              size="small"
              danger={u.activo}
              loading={busyId === u.id}
              onClick={() => toggle(u)}
            >
              {u.activo ? 'Desactivar' : 'Activar'}
            </Button>
          )}
        </span>
      ),
    },
  ];

  return (
    <div className="page">
      {modalContext}
      <header>
        <h1 className="page-title">Usuarios</h1>
        <p className="page-subtitle">
          Activa o desactiva cuentas. Los roles no se cambian desde aquí.
        </p>
      </header>

      <section className="admin-users-filters">
        <Input
          size="large"
          allowClear
          prefix={<SearchOutlined />}
          placeholder="Buscar por nombre o teléfono"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Segmented<RoleFilter>
          options={[
            { value: 'todos', label: 'Todos' },
            { value: 'cliente', label: 'Clientes' },
            { value: 'tecnico', label: 'Técnicos' },
            { value: 'admin', label: 'Admins' },
          ]}
          value={role}
          onChange={setRole}
        />
        <Segmented<StatusFilter>
          options={[
            { value: 'todos', label: 'Cualquier estado' },
            { value: 'activos', label: 'Activos' },
            { value: 'inactivos', label: 'Inactivos' },
          ]}
          value={status}
          onChange={setStatus}
        />
      </section>

      <section className="surface-card">
        <Table
          size="middle"
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={visible}
          pagination={{ pageSize: 20, hideOnSinglePage: true, showSizeChanger: false }}
          scroll={{ x: true }}
          locale={{ emptyText: 'No hay usuarios con estos filtros' }}
        />
        <p className="hint">
          {visible.length} de {users.length} usuarios. El correo no se muestra: se guarda en Supabase Auth,
          fuera del alcance del panel.
        </p>
      </section>
    </div>
  );
}
