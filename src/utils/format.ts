import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

export const fullName =(u: { nombre: string; apellidos: string }) =>
  `${u.nombre} ${u.apellidos}`.trim();

export const initials = (u: { nombre: string; apellidos: string }) =>
  `${u.nombre.charAt(0)}${u.apellidos.charAt(0)}`.toUpperCase();

// "4 de diciembre de 2026, 15:30" (dayjs ya está en español desde main.tsx)
export const formatDateTime = (iso: string) => dayjs(iso).format('D [de] MMMM [de] YYYY, HH:mm');

// "hace 5 minutos", "hace 2 días" (en español por el locale de main.tsx)
export const formatRelative = (iso: string) => dayjs(iso).fromNow();

const money =new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

// "$1,234.50" en pesos mexicanos (CLAUDE.md: Convenciones)
export const formatMoney = (amount: number) => money.format(amount);

const pad = (n: number) => String(n).padStart(2, '0');

// Valor para <input type="date"> (YYYY-MM-DD) en hora local, con días de desplazamiento
export function toDateInput(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}