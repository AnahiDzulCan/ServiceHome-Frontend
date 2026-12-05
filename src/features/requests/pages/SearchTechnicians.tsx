import { useState } from 'react';
import { Empty, Select, Skeleton, TreeSelect } from 'antd';
import { ArrowLeftOutlined, EnvironmentOutlined } from '@ant-design/icons';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../auth/hooks';
import { useCategories, useZones } from '../../catalog/hooks';
import RequestModal from '../components/RequestModal';
import TechnicianCard from '../components/TechnicianCard';
import { useTechnicianSearch } from '../hooks';
import type { TechnicianResult } from '../types';
import '../../../styles/components/page.css';
import '../../../styles/pages/search-technicians.css';

const toId = (value: string | null) => (value && /^\d+$/.test(value) ? Number(value) : null);

// /cliente/buscar?categoria=:id&zona=:id — la zona por defecto es la del perfil del cliente
export default function SearchTechnicians() {
  const [params, setParams] = useSearchParams();
  const { user } = useAuth();
  const { categories, loading: categoriesLoading } = useCategories();
  const { tree, loading: zonesLoading } = useZones();

  const categoriaId = toId(params.get('categoria'));
  const zonaId = toId(params.get('zona')) ?? user?.profile.zona_id ?? null;
  const category = categories.find((c) => c.id === categoriaId) ?? null;
  const { technicians, loading } = useTechnicianSearch(categoriaId, zonaId);

  const [selected, setSelected] = useState<TechnicianResult | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const setParam = (key: 'categoria' | 'zona', value: number) => {
    const next = new URLSearchParams(params);
    next.set(key, String(value));
    setParams(next, { replace: true });
  };

  const openRequest = (technician: TechnicianResult) => {
    setSelected(technician);
    setModalOpen(true);
  };

  const renderResults = () => {
    if (!categoriaId) return <Empty description="Elige el servicio que necesitas" />;
    if (!zonaId) return <Empty description="Elige tu zona para ver técnicos disponibles" />;
    if (loading) return <Skeleton active avatar paragraph={{ rows: 3 }} />;
    if (technicians.length === 0) {
      return <Empty description="Aún no hay técnicos para este servicio en tu zona" />;
    }
    return (
      <div className="technician-grid">
        {technicians.map((t) => (
          <TechnicianCard key={t.id} technician={t} onRequest={openRequest} />
        ))}
      </div>
    );
  };

  return (
    <div className="page">
      <header>
        <Link to="/cliente/inicio" className="page-back">
          <ArrowLeftOutlined /> Inicio
        </Link>
        <h1 className="page-title">{category?.nombre ?? 'Buscar técnico'}</h1>
        {category?.descripcion && <p className="page-subtitle">{category.descripcion}</p>}
      </header>

      <section className="search-filters">
        <Select
          size="large"
          placeholder="Servicio"
          loading={categoriesLoading}
          options={categories.map((c) => ({ value: c.id, label: c.nombre }))}
          value={categoriaId ?? undefined}
          onChange={(v: number) => setParam('categoria', v)}
        />
        <TreeSelect
          size="large"
          placeholder="Tu zona"
          prefix={<EnvironmentOutlined />}
          treeData={tree}
          loading={zonesLoading}
          value={zonaId ?? undefined}
          onChange={(v: number) => setParam('zona', v)}
          treeDefaultExpandAll
          showSearch={{ treeNodeFilterProp: 'title' }}
        />
      </section>

      {renderResults()}

      <RequestModal
        category={category}
        technician={selected}
        zonaId={zonaId}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
