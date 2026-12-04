import { Button } from 'antd';
import { LogoutOutlined } from '@ant-design/icons';
import { useAuth } from './authContext';

export default function SignOutButton() {
  const { signOut } = useAuth();

  return (
    <Button size="large" icon={<LogoutOutlined />} onClick={() => void signOut()}>
      Cerrar sesión
    </Button>
  );
}
