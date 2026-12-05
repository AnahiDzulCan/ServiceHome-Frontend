import type { ReactNode } from 'react';
import '../../styles/components/stat-tile.css';

interface Props {
  label: string; // en oración, sin dos puntos
  value: ReactNode;
  hint?: ReactNode; // línea secundaria opcional
  icon?: ReactNode;
  onClick?: () => void; // si existe, la tarjeta es un botón
}

// Indicador: un número con su etiqueta (fila de KPIs en los inicios)
export default function StatTile({ label, value, hint, icon, onClick }: Props) {
  const content = (
    <>
      <span className="stat-tile-label">
        {icon && <span className="stat-tile-icon">{icon}</span>}
        {label}
      </span>
      <span className="stat-tile-value">{value}</span>
      {hint && <span className="stat-tile-hint">{hint}</span>}
    </>
  );

  return onClick ? (
    <button type="button" className="stat-tile is-clickable" onClick={onClick}>
      {content}
    </button>
  ) : (
    <div className="stat-tile">{content}</div>
  );
}
