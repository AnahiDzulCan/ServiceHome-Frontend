import { useState } from 'react';
import { Button, Form, Input, Result, message } from 'antd';
import { KeyOutlined, LockOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import AuthCard from '../../../components/ui/AuthCard';
import PageLoader from '../../../components/ui/PageLoader';
import { updatePassword } from '../api';
import { useAuth } from '../hooks';
import { confirmPasswordRules, passwordRules } from '../validation';
import '../../../styles/components/form.css';

interface ResetValues {
  password: string;
  confirmPassword: string;
}

// /restablecer: destino del enlace del correo. Supabase crea una sesión temporal al abrirlo,
// por eso esta ruta NO va dentro de PublicOnly (que mandaría al usuario a su inicio).
export default function ResetPassword() {
  const { session, loading } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleFinish = async ({ password }: ResetValues) => {
    setSubmitting(true);
    const error = await updatePassword(password);
    setSubmitting(false);
    if (error) {
      message.error(error);
      return;
    }
    message.success('Tu contraseña se actualizó');
    navigate('/', { replace: true });
  };

  if (loading) return <PageLoader />;

  // Enlace vencido, ya usado o visita directa sin sesión
  if (!session) {
    return (
      <AuthCard
        icon={<KeyOutlined />}
        title="Enlace no válido"
        footer={<Link to="/login">Volver a iniciar sesión</Link>}
      >
        <Result
          status="warning"
          title="El enlace venció o ya se usó"
          subTitle="Pide uno nuevo para restablecer tu contraseña."
          extra={
            <Button type="primary" size="large" onClick={() => navigate('/recuperar')}>
              Pedir otro enlace
            </Button>
          }
        />
      </AuthCard>
    );
  }

  return (
    <AuthCard icon={<KeyOutlined />} title="Nueva contraseña" subtitle="Elige una contraseña segura">
      <Form<ResetValues>
        className="app-form"
        layout="vertical"
        requiredMark={false}
        onFinish={handleFinish}
      >
        <Form.Item label="Nueva contraseña" name="password" rules={passwordRules} hasFeedback>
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

        <Button type="primary" htmlType="submit" size="large" block loading={submitting}>
          Guardar contraseña
        </Button>
      </Form>
    </AuthCard>
  );
}
