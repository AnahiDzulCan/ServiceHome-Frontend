import { useState } from 'react';
import { Button, Form, Input, Result, message } from 'antd';
import { KeyOutlined, MailOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import AuthCard from '../../../components/ui/AuthCard';
import { sendPasswordReset } from '../api';
import '../../../styles/components/form.css';

interface ForgotValues {
  email: string;
}

// /recuperar: envía el enlace para restablecer la contraseña
export default function ForgotPassword() {
  const [submitting, setSubmitting] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const handleFinish = async ({ email }: ForgotValues) => {
    setSubmitting(true);
    const error = await sendPasswordReset(email.trim());
    setSubmitting(false);
    if (error) message.error(error);
    else setSentTo(email.trim());
  };

  const footer = <Link to="/login">Volver a iniciar sesión</Link>;

  // Mismo mensaje exista o no la cuenta, para no revelar qué correos están registrados
  if (sentTo) {
    return (
      <AuthCard icon={<MailOutlined />} title="Revisa tu correo" footer={footer}>
        <Result
          status="success"
          title="Enlace enviado"
          subTitle={`Si existe una cuenta con ${sentTo}, recibirás un enlace para crear una contraseña nueva.`}
        />
      </AuthCard>
    );
  }

  return (
    <AuthCard
      icon={<KeyOutlined />}
      title="Recuperar contraseña"
      subtitle="Te enviaremos un enlace para crear una nueva"
      footer={footer}
    >
      <Form<ForgotValues>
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

        <Button type="primary" htmlType="submit" size="large" block loading={submitting}>
          Enviar enlace
        </Button>
      </Form>
    </AuthCard>
  );
}
