import { Badge } from 'antd';
import type { NavItem } from '../../types/navigation';

// Ícono de un ítem del menú con su contador (si tiene)
export default function NavIcon({ item }: { item: NavItem }) {
  if (!item.badge) return <>{item.icon}</>;
  return (
    <Badge count={item.badge} size="small" overflowCount={99} title={`${item.badge} sin leer`}>
      {item.icon}
    </Badge>
  );
}
