import { useState } from 'react';
import { Button, Form, Input, InputNumber, Skeleton, Tag, TreeSelect, message } from 'antd';
import {
  EnvironmentOutlined,
  HomeOutlined,
  LogoutOutlined,
  PhoneOutlined,
  SaveOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useAuth } from '../../auth/hooks';
import ChangePasswordForm from '../../auth/components/ChangePasswordForm';
import { PHONE_PATTERN } from '../../auth/validation';
import { useZones } from '../../catalog/hooks';
import { fullName, initials } from '../../../utils/format';
import { roleLabel } from '../../../utils/navigation';
import { saveMyProfile } from '../api';
import { useMyProfile } from '../hooks';
import type { MyProfile } from '../types';
import '../../../styles/components/form.css';
import '../../../styles/components/page.css';
import '../../../styles/pages/profile.css';

const DESCRIPTION_MAX = 1000;

interface ProfileValues {
  nombre: string;
  apellidos: string;
  telefono?: string;
  direccion?: string;
  zona_id?: number | null;
  descripcion?: string;
  experiencia_anios?: number;
}

const toFormValues = ({ profile, technician }: MyProfile): ProfileValues => ({
  nombre: profile.nombre,
  apellidos: profile.apellidos,
  telefono: profile.telefono ?? '',
  direccion: profile.direccion ?? '',
  zona_id: profile.zona_id,
  descripcion: technician?.descripcion ?? '',
  experiencia_anios: technician?.experiencia_anios ?? 0,
});

// /cliente/perfil, /tecnico/perfil, /admin/perfil. El técnico además edita su perfil profesional.
export default function Profile() {
  const { user, session, refresh, signOut } = useAuth();
  const isTechnician = user?.role === 'tecnico';
  const userId = user?.profile.id ?? '';
  const { myProfile, loading, reload } = useMyProfile(userId, isTechnician);
  const { tree, loading: zonesLoading } = useZones();
  const [form] = Form.useForm<ProfileValues>();
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const handleFinish = async (values: ProfileValues) => {
    setSaving(true);
    const error = await saveMyProfile(userId, {
      nombre: values.nombre,
      apellidos: values.apellidos,
      telefono: values.telefono,
      direccion: values.direccion,
      zona_id: values.zona_id ?? null,
      technician: isTechnician
        ? { descripcion: values.descripcion, experiencia_anios: values.experiencia_anios ?? 0 }
        : undefined,
    });
    if (error) {
      setSaving(false);
      return message.error(error);
    }
    // Actualiza nombre del menú, zona por defecto de la búsqueda, dirección del modal…
    await Promise.all([refresh(), reload()]);
    setSaving(false);
    setDirty(false);
    message.success('Tus datos se guardaron');
  };

  return (
    <div className="page is-narrow">
      <header className="profile-header">
        <span className="profile-avatar">{initials(user.profile)}</span>
        <div>
          <h1 className="page-title">{fullName(user.profile) || 'Mi perfil'}</h1>
          <p className="page-subtitle">
            {roleLabel[user.role]} · {session?.user.email}
          </p>
        </div>
      </header>

      {loading || !myProfile ? (
        <Skeleton active paragraph={{ rows: 8 }} />
      ) : (
        <Form<ProfileValues>
          form={form}
          className="app-form profile-form"
          layout="vertical"
          requiredMark={false}
          initialValues={toFormValues(myProfile)}
          onValuesChange={() => setDirty(true)}
          onFinish={handleFinish}
        >
          <section className="surface-card">
            <h2 className="section-title">Datos personales</h2>
            <div className="app-form-row">
              <Form.Item
                label="Nombre"
                name="nombre"
                rules={[
                  { required: true, whitespace: true, message: 'Ingresa tu nombre' },
                  { max: 80, message: 'Máximo 80 caracteres' },
                ]}
              >
                <Input size="large" prefix={<UserOutlined />} autoComplete="given-name" />
              </Form.Item>
              <Form.Item
                label="Apellidos"
                name="apellidos"
                rules={[
                  { required: true, whitespace: true, message: 'Ingresa tus apellidos' },
                  { max: 80, message: 'Máximo 80 caracteres' },
                ]}
              >
                <Input size="large" prefix={<UserOutlined />} autoComplete="family-name" />
              </Form.Item>
            </div>

            <Form.Item
              label={isTechnician ? 'Teléfono' : 'Teléfono (opcional)'}
              name="telefono"
              extra={
                isTechnician
                  ? 'El cliente lo verá cuando aceptes su solicitud.'
                  : 'El técnico lo verá cuando acepte tu solicitud.'
              }
              rules={[
                { required: isTechnician, whitespace: true, message: 'Ingresa tu teléfono' },
                { pattern: PHONE_PATTERN, message: 'Usa de 7 a 20 dígitos (se permiten + ( ) - y espacios)' },
              ]}
            >
              <Input size="large" prefix={<PhoneOutlined />} type="tel" autoComplete="tel" />
            </Form.Item>

            <Form.Item
              label="Dirección (opcional)"
              name="direccion"
              extra={isTechnician ? undefined : 'Se usará como dirección sugerida en tus solicitudes.'}
              rules={[{ max: 250, message: 'Máximo 250 caracteres' }]}
            >
              <Input
                size="large"
                prefix={<HomeOutlined />}
                placeholder="Calle, número y colonia"
                autoComplete="street-address"
              />
            </Form.Item>

            <Form.Item
              label={isTechnician ? 'Zona donde vives (opcional)' : 'Zona (opcional)'}
              name="zona_id"
              extra={isTechnician ? undefined : 'La usamos para mostrarte técnicos cerca de ti.'}
            >
              <TreeSelect
                size="large"
                treeData={tree}
                loading={zonesLoading}
                placeholder="Selecciona tu zona"
                prefix={<EnvironmentOutlined />}
                treeDefaultExpandAll
                allowClear
                showSearch={{ treeNodeFilterProp: 'title' }}
              />
            </Form.Item>
          </section>

          {isTechnician && myProfile.technician && (
            <>
              <section className="surface-card">
                <h2 className="section-title">Perfil profesional</h2>
                <Form.Item
                  label="Años de experiencia"
                  name="experiencia_anios"
                  rules={[{ required: true, message: 'Indica tus años de experiencia' }]}
                >
                  <InputNumber size="large" min={0} max={60} precision={0} />
                </Form.Item>
                <Form.Item
                  label="Descripción (opcional)"
                  name="descripcion"
                  extra="Los clientes la ven cuando buscan técnicos."
                  rules={[{ max: DESCRIPTION_MAX, message: `Máximo ${DESCRIPTION_MAX} caracteres` }]}
                >
                  <Input.TextArea
                    rows={4}
                    maxLength={DESCRIPTION_MAX}
                    showCount
                    placeholder="Ej.: Plomero con 10 años de experiencia en instalaciones residenciales."
                  />
                </Form.Item>
              </section>

              <section className="surface-card">
                <h2 className="section-title">Especialidades y zonas de servicio</h2>
                <p className="hint profile-readonly-hint">
                  Las asigna el administrador al verificarte. Si necesitas un cambio, contáctalo.
                </p>
                <div className="profile-readonly">
                  <span className="profile-readonly-label">Especialidades</span>
                  <div className="profile-tags">
                    {myProfile.technician.categorias.length
                      ? myProfile.technician.categorias.map((c) => <Tag key={c}>{c}</Tag>)
                      : <span className="hint">Sin asignar</span>}
                  </div>
                  <span className="profile-readonly-label">Zonas</span>
                  <div className="profile-tags">
                    {myProfile.technician.zonas.length
                      ? myProfile.technician.zonas.map((z) => <Tag key={z}>{z}</Tag>)
                      : <span className="hint">Sin asignar</span>}
                  </div>
                </div>
              </section>
            </>
          )}

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            icon={<SaveOutlined />}
            loading={saving}
            disabled={!dirty}
          >
            Guardar cambios
          </Button>
        </Form>
      )}

      <section className="surface-card">
        <h2 className="section-title">Seguridad</h2>
        <ChangePasswordForm />
      </section>

      <Button size="large" danger block icon={<LogoutOutlined />} onClick={() => void signOut()}>
        Cerrar sesión
      </Button>
    </div>
  );
}
