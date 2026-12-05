import { useState } from 'react';
import { Drawer } from 'antd';
import { MenuOutlined } from '@ant-design/icons';
import NavIcon from './NavIcon';
import type { NavItem } from '../../types/navigation';

interface Props {
  items: NavItem[];
  activeKey: string;
  onSelect: (key: string) => void;
}

// Más de 5 ítems no caben en la barra: se muestran 4 y el resto va en "Más"
const MAX_VISIBLE = 5;

export default function BottomNav({ items, activeKey, onSelect }: Props) {
  const [moreOpen, setMoreOpen] = useState(false);
  const overflow = items.length > MAX_VISIBLE;
  const visible = overflow ? items.slice(0, MAX_VISIBLE - 1) : items;
  const hidden = overflow ? items.slice(MAX_VISIBLE - 1) : [];
  const moreActive = hidden.some((i) => i.key === activeKey);

  const select = (key: string) => {
    setMoreOpen(false);
    onSelect(key);
  };

  return (
    <>
      <nav className="bottom-nav" aria-label="Principal">
        {visible.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`bottom-nav-item${item.key === activeKey ? ' is-active' : ''}`}
            aria-current={item.key === activeKey ? 'page' : undefined}
            onClick={() => select(item.key)}
          >
            <span className="bottom-nav-icon"><NavIcon item={item} /></span>
            <span className="bottom-nav-label">{item.label}</span>
          </button>
        ))}
        {overflow && (
          <button
            type="button"
            className={`bottom-nav-item${moreActive ? ' is-active' : ''}`}
            aria-haspopup="dialog"
            aria-expanded={moreOpen}
            onClick={() => setMoreOpen(true)}
          >
            <span className="bottom-nav-icon">
              {/* Si algo escondido tiene contador, "Más" lo suma */}
              <NavIcon
                item={{
                  key: 'more',
                  label: 'Más',
                  icon: <MenuOutlined />,
                  badge: hidden.reduce((sum, i) => sum + (i.badge ?? 0), 0),
                }}
              />
            </span>
            <span className="bottom-nav-label">Más</span>
          </button>
        )}
      </nav>

      {overflow && (
        <Drawer
          placement="bottom"
          open={moreOpen}
          onClose={() => setMoreOpen(false)}
          title="Más opciones"
          size="auto"
          className="bottom-nav-more"
        >
          <nav className="sidebar-nav" aria-label="Más opciones">
            {hidden.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`sidebar-item${item.key === activeKey ? ' is-active' : ''}`}
                aria-current={item.key === activeKey ? 'page' : undefined}
                onClick={() => select(item.key)}
              >
                <span className="sidebar-item-icon"><NavIcon item={item} /></span>
                {item.label}
              </button>
            ))}
          </nav>
        </Drawer>
      )}
    </>
  );
}
