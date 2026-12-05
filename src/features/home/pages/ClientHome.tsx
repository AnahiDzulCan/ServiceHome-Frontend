import { useState } from 'react';
import AnnouncementCarousel from '../../announcements/components/AnnouncementCarousel';
import CategoryCard from '../../catalog/components/CategoryCard';
import RequestModal from '../../requests/components/RequestModal';
import { useAuth } from '../../auth/hooks';
import { mockAnnouncements } from '../../../mocks/announcements';
import { mockCategories } from '../../../mocks/categories';
import type { Category } from '../../catalog/types';
import '../../../styles/components/page.css';
import '../../../styles/pages/client-home.css';

export default function ClientHome() {
  const { user } = useAuth();
  const name = user?.profile.nombre;
  const [selected, setSelected] = useState<Category | null>(null);
  const [open, setOpen] = useState(false);

  // El saludo va solo en el primer banner
  const items = mockAnnouncements.map((a, i) =>
    i === 0 ? { ...a, eyebrow: name ? `Hola, ${name}` : 'Hola' } : a,
  );

  const handleSelect = (category: Category) => {
    setSelected(category);
    setOpen(true);
  };

  return (
    <div className="page">
      <AnnouncementCarousel items={items} />

      <section>
        <h2 className="section-title">Explorar</h2>
        <div className="category-grid">
          {mockCategories
            .filter((c) => c.activa)
            .map((c) => (
              <CategoryCard key={c.id} category={c} onSelect={handleSelect} />
            ))}
        </div>
      </section>

      <RequestModal category={selected} open={open} onClose={() => setOpen(false)} />
    </div>
  );
}