import { ToolOutlined, UserAddOutlined, UserOutlined } from '@ant-design/icons';
import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthCard from '../../../components/ui/AuthCard';
import '../../../styles/pages/role-selection.css';

interface RoleOption {
  label: string;
  icon: ReactNode;
  to: string;
}

const options: RoleOption[] = [
  { label: 'Cliente', icon: <UserOutlined />, to: '/registro/cliente' },
  { label: 'Técnico', icon: <ToolOutlined />, to: '/registro/tecnico' },
];

// /registro: el usuario elige cómo quiere registrarse (el rol queda fijo en la base)
export default function RoleSelection() {
  const navigate = useNavigate();

  return (
    <AuthCard
      icon={<UserAddOutlined />}
      title="Crea tu cuenta"
      subtitle="¿Cómo quieres usar ServiceHome?"
      maxWidth={560}
      footer={
        <>
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </>
      }
    >
      <div className="role-selection-options">
        {options.map((o) => (
          <button
            key={o.label}
            type="button"
            className="role-selection-option"
            onClick={() => navigate(o.to)}
          >
            <span className="role-selection-option-icon">{o.icon}</span>
            <span className="role-selection-option-label">{o.label}</span>
          </button>
        ))}
      </div>
    </AuthCard>
  );
}
