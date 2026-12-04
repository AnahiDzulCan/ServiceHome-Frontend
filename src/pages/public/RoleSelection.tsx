import { LoginOutlined, ToolOutlined, UserOutlined } from '@ant-design/icons';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthCard from '../../components/ui/AuthCard.tsx';
import '../../styles/pages/role-selection.css';

interface RoleOption {
  label: string;
  icon: ReactNode;
  to: string;
}

const options: RoleOption[] = [
  { label: 'Cliente', icon: <UserOutlined />, to: '/cliente/inicio' },
  { label: 'Técnico', icon: <ToolOutlined />, to: '/tecnico/inicio' },
];

export default function RoleSelection() {
  const navigate = useNavigate();

  return (
    <AuthCard
      icon={<LoginOutlined />}
      title="Elige tu rol"
      subtitle="Selecciona cómo deseas ingresar"
      maxWidth={560}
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
