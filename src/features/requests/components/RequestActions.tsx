import { useState } from 'react';
import { Button, Popconfirm, message } from 'antd';
import {
  CheckOutlined,
  CloseOutlined,
  FileDoneOutlined,
  PlayCircleOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { updateRequestStatus } from '../api';
import { CLIENT_CANCELLABLE, type Viewer } from '../constants';
import type { RequestStatus } from '../types';

interface Props {
  viewer: Viewer;
  requestId: string;
  estado: RequestStatus;
  onChanged: () => Promise<void>;
}

/**
 * Solo las acciones válidas para el rol y el estado (validate_status_transition):
 * - técnico: pendiente → aceptar / rechazar · aceptado → iniciar · en_proceso → cerrar (factura)
 * - cliente: pendiente / aceptado → cancelar
 */
export default function RequestActions({ viewer, requestId, estado, onChanged }: Props) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState<RequestStatus | null>(null);

  const change = async (next: RequestStatus, success: string) => {
    setBusy(next);
    const error = await updateRequestStatus(requestId, next);
    setBusy(null);
    if (error) return message.error(error);
    message.success(success);
    await onChanged();
  };

  if (viewer === 'cliente') {
    if (!CLIENT_CANCELLABLE.includes(estado)) return null;
    return (
      <Popconfirm
        title="¿Cancelar esta solicitud?"
        description="El técnico recibirá un aviso. Esta acción no se puede deshacer."
        okText="Sí, cancelar"
        cancelText="No"
        okButtonProps={{ danger: true }}
        onConfirm={() => change('cancelado', 'Cancelaste la solicitud')}
      >
        <Button size="large" danger block icon={<CloseOutlined />} loading={busy === 'cancelado'}>
          Cancelar solicitud
        </Button>
      </Popconfirm>
    );
  }

  if (estado === 'pendiente') {
    return (
      <div className="request-actions">
        <Popconfirm
          title="¿Rechazar esta solicitud?"
          description="El cliente recibirá un aviso y podrá buscar a otro técnico."
          okText="Sí, rechazar"
          cancelText="No"
          okButtonProps={{ danger: true }}
          onConfirm={() => change('rechazado', 'Rechazaste la solicitud')}
        >
          <Button
            size="large"
            danger
            icon={<CloseOutlined />}
            loading={busy === 'rechazado'}
            disabled={busy === 'aceptado'}
          >
            Rechazar
          </Button>
        </Popconfirm>
        <Button
          type="primary"
          size="large"
          icon={<CheckOutlined />}
          loading={busy === 'aceptado'}
          disabled={busy === 'rechazado'}
          onClick={() => change('aceptado', 'Aceptaste la solicitud. El cliente ya puede ver tu teléfono.')}
        >
          Aceptar
        </Button>
      </div>
    );
  }

  if (estado === 'aceptado') {
    return (
      <Popconfirm
        title="¿Iniciar el servicio?"
        description="Hazlo cuando llegues al domicilio del cliente."
        okText="Sí, iniciar"
        cancelText="No"
        onConfirm={() => change('en_proceso', 'Servicio en proceso')}
      >
        <Button type="primary" size="large" block icon={<PlayCircleOutlined />} loading={busy === 'en_proceso'}>
          Iniciar servicio
        </Button>
      </Popconfirm>
    );
  }

  if (estado === 'en_proceso') {
    return (
      <Button
        type="primary"
        size="large"
        block
        icon={<FileDoneOutlined />}
        onClick={() => navigate(`/tecnico/solicitudes/${requestId}/cerrar`)}
      >
        Cerrar servicio
      </Button>
    );
  }

  return null;
}
