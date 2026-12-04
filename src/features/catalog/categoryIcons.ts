import { createElement, type ReactElement } from 'react';
import { Droplets, Leaf, Wrench, Zap, type LucideIcon, type LucideProps } from 'lucide-react';

const icons: Record<string, LucideIcon> = {
  Plomería: Droplets,
  Jardinería: Leaf,
  Electricidad: Zap,
};

// Devuelve el ícono ya creado (no el componente) para no declarar componentes durante el render
export function renderCategoryIcon(name: string, props?: LucideProps): ReactElement {
  return createElement(icons[name] ?? Wrench, props);
}
