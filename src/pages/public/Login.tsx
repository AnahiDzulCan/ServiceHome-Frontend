import { Button, Form, Input } from 'antd';
import { LockOutlined, LoginOutlined, MailOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import AuthCard from '../../components/ui/AuthCard';
import '../../styles/components/form.css';
import '../../styles/pages/login.css';

interface LoginValues {
  email: string;
  password: string;
}

export default function Login() {
  const navigate = useNavigate();

  const handleFinish = (values: LoginValues) => {
    console.log(values); // solo para ver qué captura el formulario
    navigate('/seleccionRol'); // temporal, hasta tener el back
  };

  return (
    <AuthCard icon={<LoginOutlined />} title="Bienvenido" subtitle="Inicia sesión en tu cuenta">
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
          <Input size="large" prefix={<MailOutlined />} placeholder="tu@ejemplo.com" />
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
          <Input.Password size="large" prefix={<LockOutlined />} placeholder="••••••••" />
        </Form.Item>

        <Button type="primary" htmlType="submit" size="large" block>
          Iniciar sesión
        </Button>
      </Form>
    </AuthCard>
  );
}
