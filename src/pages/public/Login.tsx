import { useState } from 'react';
import { Button, Form, Input, message } from 'antd';
import { LockOutlined, LoginOutlined, MailOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import AuthCard from '../../components/ui/AuthCard';
import { signIn } from '../../features/auth/api';
import '../../styles/components/form.css';
import '../../styles/pages/login.css';

interface LoginValues {
  email: string;
  password: string;
}

export default function Login() {
  const [submitting, setSubmitting] = useState(false);

  // Si el login funciona, AuthProvider carga el rol y PublicOnly redirige solo
  const handleFinish = async (values: LoginValues) => {
    setSubmitting(true);
    const error = await signIn(values.email, values.password);
    setSubmitting(false);
    if (error) message.error(error);
  };

  return (
    <AuthCard
      icon={<LoginOutlined />}
      title="Bienvenido"
      subtitle="Inicia sesión en tu cuenta"
      footer={
        <>
          ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
        </>
      }
    >
      <Form<LoginValues>
        className="app-form"
        layout="vertical"
        requiredMark={false}
        onFinish={handleFinish}
      >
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

        <Form.Item
          name="password"
          rules={[{ required: true, message: 'Ingresa tu contraseña' }]}
          label={
            <div className="login-password-label">
              <span>Contraseña</span>
              <Link to="/recuperar">¿Olvidaste tu contraseña?</Link>
            </div>
          }
        >
          <Input.Password
            size="large"
            prefix={<LockOutlined />}
            placeholder="••••••••"
            autoComplete="current-password"
          />
        </Form.Item>

        <Button type="primary" htmlType="submit" size="large" block loading={submitting}>
          Iniciar sesión
        </Button>
      </Form>
    </AuthCard>
  );
}
