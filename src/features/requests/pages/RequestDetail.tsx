import type { ReactNode } from 'react';
import { Alert, Button, Descriptions, Result, Skeleton, Timeline } from 'antd';
import { ArrowLeftOutlined, SearchOutlined } from '@ant-design/icons';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { formatDateTime } from '../../../utils/format';
import InvoiceSection from '../../invoices/components/InvoiceSection';
import ReviewSection from '../../reviews/components/ReviewSection';
import RequestActions from '../components/RequestActions';
import RequestStatusTag from '../components/RequestStatusTag';
import { CONTACT_VISIBLE, REQUEST_STATUS, type Viewer } from '../constants';
import { useRequestDetail } from '../hooks';
import type { RequestRow, RequestStatus } from '../types';
import '../../../styles/components/page.css';
import '../../../styles/components/request-card.css';

// Color del punto del historial según el estado
const TIMELINE_COLOR: Record<RequestStatus, string> = {
  pendiente: 'gold',
  aceptado: 'blue',
  en_proceso: 'blue',
  finalizado: 'green',
  rechazado: 'red',
  cancelado: 'gray',
};

type AlertInfo = {
  type: 'info' | 'success' | 'warning';
  title: string;
  description?: string;
  action?: ReactNode;
};

// Aviso de arriba según quién ve la solicitud y en qué estado está
function alertFor(viewer: Viewer, r: RequestRow, goSearch: () => void): AlertInfo | null {
  const estado = r.estado ?? 'pendiente';
  if (viewer === 'cliente') {
    switch (estado) {
      case 'pendiente':
        return { type: 'info', title: 'Esperando respuesta del técnico', description: 'Te avisaremos cuando acepte o rechace tu solicitud.' };
      case 'aceptado':
        return { type: 'success', title: 'El técnico aceptó tu solicitud', description: 'Ya puedes ver su teléfono para coordinar los detalles.' };
      case 'en_proceso':
        return { type: 'info', title: 'El técnico está trabajando en tu servicio' };
      case 'rechazado':
        return {
          type: 'warning',
          title: 'El técnico no puede atender esta solicitud',
          description: 'Puedes pedírselo a otro técnico de la misma categoría.',
          action: (
            <Button icon={<SearchOutlined />} onClick={goSearch}>
              Buscar otro
            </Button>
          ),
        };
      case 'finalizado':
        return r.calificacion === null
          ? { type: 'success', title: 'Servicio finalizado', description: 'Revisa la factura y califica al técnico: tu opinión ayuda a otros clientes.' }
          : { type: 'success', title: 'Servicio finalizado', description: 'Gracias por calificar este servicio.' };
      default:
        return null;
    }
  }
  switch (estado) {
    case 'pendiente':
      return { type: 'info', title: 'Nueva solicitud', description: 'Revisa los detalles y acéptala o recházala. El cliente verá tu teléfono cuando aceptes.' };
    case 'aceptado':
      return { type: 'success', title: 'Aceptaste esta solicitud', description: 'Coordina con el cliente e inicia el servicio cuando llegues al domicilio.' };
    case 'en_proceso':
      return { type: 'info', title: 'Servicio en proceso', description: 'Al terminar, ciérralo con la mano de obra y los materiales para generar la factura.' };
    case 'finalizado':
      return { type: 'success', title: 'Servicio finalizado' };
    case 'cancelado':
      return { type: 'warning', title: 'Esta solicitud fue cancelada' };
    case 'rechazado':
      return { type: 'warning', title: 'Rechazaste esta solicitud' };
  }
}

// /cliente/solicitudes/:id y /tecnico/solicitudes/:id
export default function RequestDetail({ viewer }: { viewer: Viewer }) {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { detail, loading, reload } = useRequestDetail(id, viewer);
  const listPath = `/${viewer}/solicitudes`;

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
          <Button type="primary" onClick={() => navigate(listPath)}>
            Ver mis solicitudes
          </Button>
        }
      />
    );
  }

  const { request: r, history, counterpartPhone } = detail;
  const estado = r.estado ?? 'pendiente';
  const isClient = viewer === 'cliente';
  const contactVisible = CONTACT_VISIBLE.includes(estado);
  const alert = alertFor(viewer, r, () =>
    navigate(`/cliente/buscar?categoria=${r.categoria_id}&zona=${r.zona_id}`),
  );

  return (
    <div className="page is-narrow">
      <header>
        <Link to={listPath} className="page-back">
          <ArrowLeftOutlined /> Mis solicitudes
        </Link>
        <div className="page-heading">
          <h1 className="page-title">{r.categoria}</h1>
          <RequestStatusTag status={estado} />
        </div>
      </header>

      {alert && <Alert showIcon {...alert} />}

      <section className="surface-card">
        <h2 className="section-title">Detalles</h2>
        <Descriptions
          column={{ xs: 1, sm: 2 }}
          size="small"
          items={[
            isClient
              ? { key: 'quien', label: 'Técnico', children: r.tecnico_nombre ?? 'Técnico no disponible' }
              : { key: 'quien', label: 'Cliente', children: r.cliente_nombre ?? 'Cliente' },
            {
              key: 'tel',
              label: isClient ? 'Teléfono del técnico' : 'Teléfono del cliente',
              children: contactVisible
                ? counterpartPhone ?? 'No registrado'
                : isClient
                  ? 'Visible cuando acepte la solicitud'
                  : 'Visible cuando aceptes la solicitud',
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

      {estado === 'finalizado' && (
        <>
          <InvoiceSection requestId={id} showJustification={!isClient} />
          <ReviewSection viewer={viewer} request={r} onReviewed={reload} />
        </>
      )}

      <RequestActions viewer={viewer} requestId={id} estado={estado} onChanged={reload} />
    </div>
  );
}
