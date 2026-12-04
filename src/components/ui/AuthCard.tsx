import type { ReactNode } from 'react';
import '../../styles/components/auth-card.css';

interface Props {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  footer?: ReactNode;
  maxWidth?: number;
  children?: ReactNode;
}

export default function AuthCard({
  icon,
  title,
  subtitle,
  footer,
  maxWidth = 420,
  children,
}: Props) {
  return (
    <main className="auth-page">
      <section className="auth-card fade-in" style={{ maxWidth }}>
        <div className="auth-icon">{icon}</div>
        <h1 className="auth-title">{title}</h1>
        {subtitle && <p className="auth-subtitle">{subtitle}</p>}
        {children}
        {footer && <p className="auth-footer">{footer}</p>}
      </section>
    </main>
  );
}
