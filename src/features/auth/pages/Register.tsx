import { useState } from 'react';
import { Button, Form, Input, InputNumber, Result, TreeSelect, message } from 'antd';
import {
  EnvironmentOutlined,
  HomeOutlined,
  LockOutlined,
  MailOutlined,
  PhoneOutlined,
  ToolOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import AuthCard from '../../../components/ui/AuthCard';
import { useZones } from '../../catalog/hooks';
import { signUp } from '../api';
import type { RegisterData } from '../types';
import { confirmPasswordRules, PHONE_PATTERN, passwordRules } from '../validation';
import '../../../styles/components/form.css';

interface Props {
  role: 'cliente' | 'tecnico';
}

interface RegisterValues {
  nombre: string;
  apellidos: string;
  email: string;
  password: string;
  confirmPassword: string;
  telefono?: string;
  direccion?: string;
  zona_id?: number;
  experiencia_anios?: number;
}

const trimOrUndefined = (v?: string) => v?.trim() || undefined;

// /registro/cliente y /registro/tecnico. Si el registro devuelve sesión,
// AuthProvider carga el rol y PublicOnly redirige solo al inicio que corresponde.
export default function Register({ role }: Props) {
  const isTechnician = role === 'tecnico';
  const { tree, loading: zonesLoading } = useZones();
  const [submitting, setSubmitting] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState<string | null>(null);

  const handleFinish = async (values: RegisterValues) => {
    const data: RegisterData = {
      email: values.email.trim(),
      password: values.password,
      nombre: values.nombre.trim(),
      apellidos: values.apellidos.trim(),
      telefono: trimOrUndefined(values.telefono),
      direccion: trimOrUndefined(values.direccion),
      zona_id: values.zona_id,
      ...(isTechnician && { rol: 'tecnico', experiencia_anios: values.experiencia_anios ?? 0 }),
    };

    setSubmitting(true);
    const { error, needsConfirmation } = await signUp(data);
    setSubmitting(false);

    if (error) message.error(error);
    else if (needsConfirmation) setConfirmationSent(data.email);
    else message.success('¡Tu cuenta está lista!');
  };

  const loginLink = (
    <>
      ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
    </>
  );

  // Solo si en Supabase está activado "Confirm email"
  if (confirmationSent) {
    return (
      <AuthCard icon={<MailOutlined />} title="Revisa tu correo" footer={loginLink}>
        <Result
          status="success"
          title="Te enviamos un enlace de confirmación"
          subTitle={`Abre el correo que enviamos a ${confirmationSent} para activar tu cuenta.`}
        />
      </AuthCard>
    );
  }

  return (
    <AuthCard
      icon={isTechnician ? <ToolOutlined /> : <UserOutlined />}
      title={isTechnician ? 'Registro de técnico' : 'Registro de cliente'}
      subtitle={
        isTechnician
          ? 'Crea tu cuenta y después envía tus documentos para verificarte'
          : 'Crea tu cuenta para solicitar servicios'
      }
      maxWidth={520}
      footer={loginLink}
    >
      <Form<RegisterValues>
        className="app-form"
        layout="vertical"
        requiredMark={false}
        initialValues={isTechnician ? { experiencia_anios: 0 } : undefined}
        onFinish={handleFinish}
      >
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
          label="Correo"
          name="email"
          rules={[
            { required: true, message: 'Ingresa tu correo' },
            { type: 'email', message: 'Correo no válido' },
          ]}
        >
          <Input
            size="large"
            prefix={<MailOutlined />}
            placeholder="tu@ejemplo.com"
            autoComplete="email"
          />
        </Form.Item>

        <div className="app-form-row">
          <Form.Item label="Contraseña" name="password" rules={passwordRules} hasFeedback>
            <Input.Password size="large" prefix={<LockOutlined />} autoComplete="new-password" />
          </Form.Item>

          <Form.Item
            label="Confirmar contraseña"
            name="confirmPassword"
            dependencies={['password']}
            rules={confirmPasswordRules('password')}
            hasFeedback
          >
            <Input.Password size="large" prefix={<LockOutlined />} autoComplete="new-password" />
          </Form.Item>
        </div>

        <Form.Item
          label={isTechnician ? 'Teléfono' : 'Teléfono (opcional)'}
          name="telefono"
          extra={isTechnician ? 'El cliente lo verá cuando aceptes su solicitud.' : undefined}
          rules={[
            { required: isTechnician, whitespace: true, message: 'Ingresa tu teléfono' },
            { pattern: PHONE_PATTERN, message: 'Usa de 7 a 20 dígitos (se permiten + ( ) - y espacios)' },
          ]}
        >
          <Input
            size="large"
            prefix={<PhoneOutlined />}
            placeholder="999 123 4567"
            type="tel"
            autoComplete="tel"
          />
        </Form.Item>

        <Form.Item
          label="Dirección (opcional)"
          name="direccion"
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
          extra={
            isTechnician
              ? 'Las zonas donde das servicio las asigna el administrador al verificarte.'
              : 'La usaremos para mostrarte técnicos cerca de ti.'
          }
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

        {isTechnician && (
          <Form.Item
            label="Años de experiencia"
            name="experiencia_anios"
            rules={[{ required: true, message: 'Indica tus años de experiencia' }]}
          >
            <InputNumber size="large" min={0} max={60} precision={0} />
          </Form.Item>
        )}

        <Button type="primary" htmlType="submit" size="large" block loading={submitting}>
          Crear cuenta
        </Button>
      </Form>
    </AuthCard>
  );
}
