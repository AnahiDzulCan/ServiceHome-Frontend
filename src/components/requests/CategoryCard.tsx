import type { Category } from '../../types/catalog';
import { renderCategoryIcon } from '../../utils/categoryIcons';
import '../../styles/components/category-card.css';

interface Props {
  category: Category;
  onSelect: (category: Category) => void;
}

export default function CategoryCard({ category, onSelect }: Props) {
  return (
    <button type="button" className="category-card" onClick={() => onSelect(category)}>
      <span className="category-card-icon">
        {renderCategoryIcon(category.nombre, { size: 22, strokeWidth: 2 })}
      </span>
      <span className="category-card-name">{category.nombre}</span>
    </button>
  );
}
