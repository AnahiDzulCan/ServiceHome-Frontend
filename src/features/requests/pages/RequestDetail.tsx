import { useState } from 'react';
import { Alert, Button, Descriptions, Popconfirm, Result, Skeleton, Timeline, message } from 'antd';
import { ArrowLeftOutlined, CloseOutlined, SearchOutlined } from '@ant-design/icons';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { formatDateTime } from '../../../utils/format';
import { updateRequestStatus } from '../api';
import RequestStatusTag from '../components/RequestStatusTag';
import { CLIENT_CANCELLABLE, CONTACT_VISIBLE, REQUEST_STATUS } from '../constants';
import { useRequestDetail } from '../hooks';
import type { RequestStatus } from '../types';
import '../../../styles/components/page.css';

// Color del punto del historial según el estado
const TIMELINE_COLOR: Record<RequestStatus, string> = {
  pendiente: 'gold',
  aceptado: 'blue',
  en_proceso: 'blue',
  finalizado: 'green',
  rechazado: 'red',
  cancelado: 'gray',
};

// /cliente/solicitudes/:id
export default function RequestDetail() {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { detail, loading, reload } = useRequestDetail(id);
  const [cancelling, setCancelling] = useState(false);

  if (loading) {
    return (
      <div className="page is-narrow">
        <Skeleton active paragraph={{ rows: 8 }} />
      </div>
    );
  }

  if (!detail) {
    return (
      <Result
        status="404"
        title="Solicitud no encontrada"
        extra={
          <Button type="primary" onClick={() => navigate('/cliente/solicitudes')}>
            Ver mis solicitudes
          </Button>
        }
      />
    );
  }

  const { request: r, history, technicianPhone } = detail;
  const estado = r.estado ?? 'pendiente';
  const canCancel = CLIENT_CANCELLABLE.includes(estado);
  const contactVisible = CONTACT_VISIBLE.includes(estado);

  const handleCancel = async () => {
    setCancelling(true);
    const error = await updateRequestStatus(id, 'cancelado');
    setCancelling(false);
    if (error) return message.error(error);
    message.success('Cancelaste la solicitud');
    await reload();
  };

  return (
    <div className="page is-narrow">
      <header>
        <Link to="/cliente/solicitudes" className="page-back">
          <ArrowLeftOutlined /> Mis solicitudes
        </Link>
        <div className="page-heading">
          <h1 className="page-title">{r.categoria}</h1>
          <RequestStatusTag status={estado} />
        </div>
      </header>

      {estado === 'pendiente' && (
        <Alert
          type="info"
          showIcon
          title="Esperando respuesta del técnico"
          description="Te avisaremos cuando acepte o rechace tu solicitud."
        />
      )}
      {estado === 'aceptado' && (
        <Alert
          type="success"
          showIcon
          title="El técnico aceptó tu solicitud"
          description="Ya puedes ver su teléfono para coordinar los detalles."
        />
      )}
      {estado === 'rechazado' && (
        <Alert
          type="warning"
          showIcon
          title="El técnico no puede atender esta solicitud"
          description="Puedes pedírselo a otro técnico de la misma categoría."
          action={
            <Button
              icon={<SearchOutlined />}
              onClick={() =>
                navigate(`/cliente/buscar?categoria=${r.categoria_id}&zona=${r.zona_id}`)
              }
            >
              Buscar otro
            </Button>
          }
        />
      )}
      {estado === 'finalizado' && (
        <Alert
          type="success"
          showIcon
          title="Servicio finalizado"
          description="Pronto podrás ver aquí la factura y calificar al técnico."
        />
      )}

      <section className="surface-card">
        <h2 className="section-title">Detalles</h2>
        <Descriptions
          column={{ xs: 1, sm: 2 }}
          size="small"
          items={[
            { key: 'tec', label: 'Técnico', children: r.tecnico_nombre ?? 'Técnico no disponible' },
            {
              key: 'tel',
              label: 'Teléfono del técnico',
              children: contactVisible
                ? technicianPhone ?? 'No registrado'
                : 'Visible cuando acepte la solicitud',
            },
            {
              key: 'fecha',
              label: 'Fecha programada',
              children: r.fecha_programada ? formatDateTime(r.fecha_programada) : '—',
            },
            { key: 'zona', label: 'Zona', children: r.zona ?? '—' },
            {
              key: 'dir',
              label: 'Dirección',
              span: 'filled',
              children: r.direccion_servicio ?? '—',
            },
            {
              key: 'desc',
              label: 'Descripción del problema',
              span: 'filled',
              children: r.descripcion ?? '—',
            },
          ]}
        />
      </section>

      <section className="surface-card">
        <h2 className="section-title">Historial</h2>
        <Timeline
          items={history.map((h) => ({
            color: TIMELINE_COLOR[h.estado],
            content: (
              <>
                <strong>{REQUEST_STATUS[h.estado].label}</strong>
                <div className="hint">{formatDateTime(h.created_at)}</div>
              </>
            ),
          }))}
        />
      </section>

      {canCancel && (
        <Popconfirm
          title="¿Cancelar esta solicitud?"
          description="El técnico recibirá un aviso. Esta acción no se puede deshacer."
          okText="Sí, cancelar"
          cancelText="No"
          okButtonProps={{ danger: true }}
          onConfirm={handleCancel}
        >
          <Button size="large" danger block icon={<CloseOutlined />} loading={cancelling}>
            Cancelar solicitud
          </Button>
        </Popconfirm>
      )}
    </div>
  );
}
