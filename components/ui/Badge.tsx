import { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  size?: 'sm' | 'md';
}

const STYLES: Record<string, { bg: string; color: string }> = {
  default: { bg: 'var(--bg-card)', color: 'var(--text-secondary)' },
  success: { bg: 'rgba(34,197,94,0.1)', color: 'var(--green)' },
  warning: { bg: 'rgba(234,179,8,0.1)', color: 'var(--yellow)' },
  danger: { bg: 'rgba(239,68,68,0.1)', color: 'var(--red)' },
  info: { bg: 'rgba(61,139,255,0.08)', color: 'var(--accent)' },
};

export default function Badge({ children, variant = 'default', size = 'sm' }: BadgeProps) {
  const s = STYLES[variant];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', padding: size === 'sm' ? '3px 10px' : '5px 14px',
      borderRadius: 100, fontSize: size === 'sm' ? 11 : 13, fontWeight: 600,
      fontFamily: 'Syne, sans-serif', letterSpacing: '0.04em', textTransform: 'uppercase',
      background: s.bg, color: s.color,
    }}>
      {children}
    </span>
  );
}