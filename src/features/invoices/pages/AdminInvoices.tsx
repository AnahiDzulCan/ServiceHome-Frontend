import { Segmented, Table, Tag } from 'antd';
import { WarningOutlined } from '@ant-design/icons';
import { useSearchParams } from 'react-router-dom';
import { formatDateTime, formatMoney } from '../../../utils/format';
import InvoiceSection from '../components/InvoiceSection';
import { useInvoiceReview } from '../hooks';
import type { InvoiceReviewRow } from '../types';
import '../../../styles/components/page.css';
import '../../../styles/pages/admin-invoices.css';

const columns = [
  {
    title: 'Fecha',
    dataIndex: 'created_at',
    key: 'fecha',
    render: (d: string) => formatDateTime(d),
  },
  { title: 'Categoría', dataIndex: 'categoria', key: 'cat' },
  {
    title: 'Técnico',
    dataIndex: 'tecnico',
    key: 'tec',
    render: (t: string | null) => t ?? 'Sin nombre',
  },
  {
    title: 'Mano de obra',
    key: 'mo',
    align: 'right' as const,
    render: (_: unknown, r: InvoiceReviewRow) => (
      <span className="admin-invoices-labor">
        {formatMoney(r.mano_obra)}
        {r.mano_obra_max !== null && (
          <span className="admin-invoices-cap">tope {formatMoney(r.mano_obra_max)}</span>
        )}
      </span>
    ),
  },
  {
    title: 'Materiales',
    dataIndex: 'total_materiales',
    key: 'mat',
    align: 'right' as const,
    render: (v: number) => formatMoney(v),
  },
  {
    title: 'Total',
    dataIndex: 'total',
    key: 'total',
    align: 'right' as const,
    render: (v: number) => <strong>{formatMoney(v)}</strong>,
  },
  {
    title: '',
    key: 'excede',
    render: (_: unknown, r: InvoiceReviewRow) =>
      r.excede_referencia ? (
        <Tag color="warning" icon={<WarningOutlined />}>
          Excede
        </Tag>
      ) : null,
  },
];

// /admin/facturas?ver=todas — por defecto solo las que exceden el tope de mano de obra
export default function AdminInvoices() {
  const [params, setParams] = useSearchParams();
  const onlyExceeded = params.get('ver') !== 'todas';
  const { invoices, loading } = useInvoiceReview(onlyExceeded);

  return (
    <div className="page">
      <header>
        <h1 className="page-title">Facturas</h1>
        <p className="page-subtitle">
          Las que superan el tope de mano de obra de su categoría llevan la justificación del técnico.
          Abre una fila para ver el detalle.
        </p>
      </header>

      <Segmented<'excedidas' | 'todas'>
        options={[
          { value: 'excedidas', label: 'Exceden el tope' },
          { value: 'todas', label: 'Todas' },
        ]}
        value={onlyExceeded ? 'excedidas' : 'todas'}
        onChange={(v) => setParams(v === 'todas' ? { ver: 'todas' } : {}, { replace: true })}
      />

      <section className="surface-card">
        <Table
          size="middle"
          rowKey="factura_id"
          loading={loading}
          columns={columns}
          dataSource={invoices}
          pagination={{ pageSize: 20, hideOnSinglePage: true, showSizeChanger: false }}
          scroll={{ x: true }}
          locale={{
            emptyText: onlyExceeded
              ? 'Ninguna factura excede el tope de su categoría'
              : 'Aún no hay facturas',
          }}
          expandable={{
            expandedRowRender: (r: InvoiceReviewRow) => (
              <div className="admin-invoices-detail">
                <InvoiceSection requestId={r.solicitud_id} showJustification />
              </div>
            ),
          }}
        />
      </section>
    </div>
  );
}
