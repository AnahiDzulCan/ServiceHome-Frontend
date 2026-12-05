import { Empty, Skeleton } from 'antd';
import { useNavigate } from 'react-router-dom';
import AnnouncementCarousel from '../../announcements/components/AnnouncementCarousel';
import { useAuth } from '../../auth/hooks';
import CategoryCard from '../../catalog/components/CategoryCard';
import { useCategories } from '../../catalog/hooks';
import { mockAnnouncements } from '../../../mocks/announcements';
import '../../../styles/components/page.css';
import '../../../styles/pages/client-home.css';

// /cliente/inicio: banners + categorías reales; al elegir una se busca técnico (docs/flows.md §4)
export default function ClientHome() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { categories, loading } = useCategories();
  const name = user?.profile.nombre;

  // El saludo va solo en el primer banner
  const items = mockAnnouncements.map((a, i) =>
    i === 0 ? { ...a, eyebrow: name ? `Hola, ${name}` : 'Hola' } : a,
  );

  return (
    <div className="page">
      <AnnouncementCarousel items={items} />

      <section>
        <h2 className="section-title">Explorar</h2>
        {loading ? (
          <Skeleton active paragraph={{ rows: 2 }} />
        ) : categories.length === 0 ? (
          <Empty description="Aún no hay servicios disponibles" />
        ) : (
          <div className="category-grid">
            {categories.map((c) => (
              <CategoryCard
                key={c.id}
                category={c}
                onSelect={(cat) => navigate(`/cliente/buscar?categoria=${cat.id}`)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
