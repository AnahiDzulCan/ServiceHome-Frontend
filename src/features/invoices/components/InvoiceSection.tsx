import { Empty, Skeleton, Tag } from 'antd';
import { formatDateTime, formatMoney } from '../../../utils/format';
import { useInvoice } from '../hooks';
import InvoiceSummary from './InvoiceSummary';
import '../../../styles/components/invoice.css';
import '../../../styles/components/page.css';

interface Props {
  requestId: string;
  // La justificación por exceder el tope es para el admin y el propio técnico
  showJustification: boolean;
}

// Factura de una solicitud finalizada (se genera con cerrar_solicitud)
export default function InvoiceSection({ requestId, showJustification }: Props) {
  const { invoice, loading } = useInvoice(requestId);

  return (
    <section className="surface-card">
      <h2 className="section-title">Factura</h2>
      {loading ? (
        <Skeleton active paragraph={{ rows: 4 }} />
      ) : !invoice ? (
        <Empty description="Esta solicitud no tiene factura" />
      ) : (
        <>
          <p className="invoice-meta">
            Emitida el {formatDateTime(invoice.created_at)}
            {showJustification && invoice.excede_referencia && (
              <>
                {' '}
                <Tag color="warning">Excede la referencia</Tag>
              </>
            )}
          </p>

          {invoice.items.length > 0 && (
            <ul className="invoice-items">
              {invoice.items.map((item) => (
                <li key={item.id} className="invoice-item">
                  <span className="invoice-item-info">
                    <span className="invoice-item-name">{item.descripcion}</span>
                    <span className="invoice-item-detail">
                      {item.cantidad} {item.unidad} × {formatMoney(item.precio_unitario)}
                    </span>
                  </span>
                  <span className="invoice-item-amount">{formatMoney(item.importe ?? 0)}</span>
                </li>
              ))}
            </ul>
          )}

          <InvoiceSummary
            labor={invoice.mano_obra}
            materials={invoice.total_materiales}
            total={invoice.total ?? invoice.mano_obra + invoice.total_materiales}
          />

          {invoice.notas && (
            <p className="invoice-note">
              <strong>Notas del técnico</strong>
              {invoice.notas}
            </p>
          )}
          {showJustification && invoice.justificacion_mano_obra && (
            <p className="invoice-note">
              <strong>Justificación de la mano de obra</strong>
              {invoice.justificacion_mano_obra}
            </p>
          )}
        </>
      )}
    </section>
  );
}
