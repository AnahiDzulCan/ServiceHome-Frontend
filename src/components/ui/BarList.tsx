import type { ReactNode } from 'react';
import { Tooltip } from 'antd';
import '../../styles/components/bar-list.css';

export interface BarListItem {
  key: string;
  label: ReactNode; // nombre de la fila (texto o Tag)
  value: number;
  tooltip: string; // texto accesible y del tooltip, p. ej. "Pendiente: 3 (25 %)"
}

interface Props {
  items: BarListItem[];
  formatValue?: (value: number) => string;
}

/**
 * Barras horizontales de una sola serie (magnitud): un color, barras delgadas desde
 * la misma base, valor al final en color de texto y tooltip por barra. Sin leyenda:
 * el título de la sección nombra la serie. El orden lo decide quien llama.
 */
export default function BarList({ items, formatValue = String }: Props) {
  const max = Math.max(...items.map((i) => i.value), 0);

  return (
    <ul className="bar-list">
      {items.map((item) => {
        const pct = max > 0 ? (item.value / max) * 100 : 0;
        return (
          <li key={item.key} className="bar-list-row">
            <span className="bar-list-label">{item.label}</span>
            <Tooltip title={item.tooltip}>
              <span className="bar-list-track" role="img" aria-label={item.tooltip} tabIndex={0}>
                {item.value > 0 && <span className="bar-list-bar" style={{ width: `${pct}%` }} />}
              </span>
            </Tooltip>
            <span className="bar-list-value">{formatValue(item.value)}</span>
          </li>
        );
      })}
    </ul>
  );
}
