import { useState } from 'react';
import { DatePicker, Empty, Skeleton, Table } from 'antd';
import { StarFilled } from '@ant-design/icons';
import dayjs, { type Dayjs } from 'dayjs';
import { REQUEST_STATUS } from '../../requests/constants';
import type { RequestStatus } from '../../requests/types';
import { useReports } from '../hooks';
import type { DateRange, RankingRow } from '../types';
import '../../../styles/components/page.css';
import '../../../styles/pages/reports.css';

const STATUSES = Object.keys(REQUEST_STATUS) as RequestStatus[];

type PivotRow = { key: string; name: string; total: number } & Partial<Record<RequestStatus, number>>;

// Las funciones de reporte devuelven una fila por (grupo, estado); aquí pasan a una fila por grupo
function pivot<T extends { estado: RequestStatus; total: number }>(rows: T[], nameOf: (row: T) => string) {
  const map = new Map<string, PivotRow>();
  for (const row of rows) {
    const name = nameOf(row);
    const entry = map.get(name) ?? { key: name, name, total: 0 };
    entry[row.estado] = (entry[row.estado] ?? 0) + row.total;
    entry.total += row.total;
    map.set(name, entry);
  }
  return [...map.values()];
}

const statusColumns = STATUSES.map((s) => ({
  title: REQUEST_STATUS[s].label,
  dataIndex: s,
  key: s,
  align: 'right' as const,
  render: (v?: number) => v ?? 0,
}));

const pivotColumns = (firstTitle: string) => [
  { title: firstTitle, dataIndex: 'name', key: 'name', fixed: 'left' as const },
  ...statusColumns,
  {
    title: 'Total',
    dataIndex: 'total',
    key: 'total',
    align: 'right' as const,
    render: (v: number) => <strong>{v}</strong>,
  },
];

const rankingColumns = [
  { title: '#', key: 'pos', width: 48, render: (_: unknown, __: RankingRow, i: number) => i + 1 },
  { title: 'Técnico', dataIndex: 'nombre', key: 'nombre', render: (v: string) => v || 'Sin nombre' },
  { title: 'Finalizados', dataIndex: 'servicios_finalizados', key: 'fin', align: 'right' as const },
  {
    title: 'Calificación',
    key: 'cal',
    align: 'right' as const,
    render: (_: unknown, r: RankingRow) =>
      r.total_calificaciones > 0 ? (
        <>
          <StarFilled className="reports-star" /> {r.promedio.toFixed(1)}
        </>
      ) : (
        '—'
      ),
  },
  { title: 'Reseñas', dataIndex: 'total_calificaciones', key: 'res', align: 'right' as const },
];

// Atajos del selector de fechas
const presets: { label: string; value: [Dayjs, Dayjs] }[] = [
  { label: 'Este mes', value: [dayjs().startOf('month'), dayjs()] },
  { label: 'Últimos 30 días', value: [dayjs().subtract(29, 'day'), dayjs()] },
  { label: 'Este año', value: [dayjs().startOf('year'), dayjs()] },
];

// /admin/reportes: servicios por categoría y por zona (filtrables por fecha) y ranking de técnicos
export default function AdminReports() {
  const [range, setRange] = useState<DateRange>({ desde: null, hasta: null });
  const { reports, loading } = useReports(range);

  const services = pivot(reports.services, (r) => r.categoria);
  const zones = pivot(reports.zones, (r) => (r.zona_padre ? `${r.zona_padre} › ${r.zona}` : r.zona));

  return (
    <div className="page">
      <header>
        <h1 className="page-title">Reportes</h1>
        <p className="page-subtitle">
          Solicitudes por categoría y zona según su estado actual. Sin fechas se muestra todo el historial.
        </p>
      </header>

      <DatePicker.RangePicker
        className="reports-range"
        size="large"
        allowClear
        presets={presets}
        format="D MMM YYYY"
        placeholder={['Desde', 'Hasta']}
        value={range.desde && range.hasta ? [dayjs(range.desde), dayjs(range.hasta)] : null}
        onChange={(dates) =>
          setRange(
            dates?.[0] && dates[1]
              ? { desde: dates[0].format('YYYY-MM-DD'), hasta: dates[1].format('YYYY-MM-DD') }
              : { desde: null, hasta: null },
          )
        }
      />

      {loading ? (
        <Skeleton active paragraph={{ rows: 10 }} />
      ) : (
        <>
          <section className="surface-card">
            <h2 className="section-title">Servicios por categoría</h2>
            {services.length === 0 ? (
              <Empty description="Sin solicitudes en este periodo" />
            ) : (
              <Table
                size="small"
                columns={pivotColumns('Categoría')}
                dataSource={services}
                pagination={false}
                scroll={{ x: true }}
              />
            )}
          </section>

          <section className="surface-card">
            <h2 className="section-title">Servicios por zona</h2>
            {zones.length === 0 ? (
              <Empty description="Sin solicitudes en este periodo" />
            ) : (
              <Table
                size="small"
                columns={pivotColumns('Zona')}
                dataSource={zones}
                pagination={false}
                scroll={{ x: true }}
              />
            )}
          </section>

          <section className="surface-card">
            <h2 className="section-title">Ranking de técnicos</h2>
            <p className="hint reports-note">Histórico completo: no depende de las fechas.</p>
            {reports.ranking.length === 0 ? (
              <Empty description="Aún no hay técnicos" />
            ) : (
              <Table
                size="small"
                rowKey="tecnico_id"
                columns={rankingColumns}
                dataSource={reports.ranking}
                pagination={false}
                scroll={{ x: true }}
              />
            )}
          </section>
        </>
      )}
    </div>
  );
}
