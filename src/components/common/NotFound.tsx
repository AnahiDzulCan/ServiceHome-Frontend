import { Button, Result } from 'antd';
import { useNavigate } from 'react-router-dom';
import '../../styles/pages/not-found.css';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <main className="not-found">
      <Result
        status="404"
        title="Página no encontrada"
        subTitle="La dirección que buscas no existe o ya no está disponible."
        extra={
          <Button type="primary" size="large" onClick={() => navigate('/', { replace: true })}>
            Volver al inicio
          </Button>
        }
      />
    </main>
  );
}
