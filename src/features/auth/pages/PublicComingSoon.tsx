import { ToolOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import AuthCard from '../../../components/ui/AuthCard';

interface Props {
  title: string;
}

// Versión pública de ComingSoon (registro, recuperar contraseña) con el estilo de AuthCard
export default function PublicComingSoon({ title }: Props) {
  return (
    <AuthCard
      icon={<ToolOutlined />}
      title={title}
      subtitle="Esta pantalla está en construcción."
      footer={<Link to="/login">Volver a iniciar sesión</Link>}
    />
  );
}
