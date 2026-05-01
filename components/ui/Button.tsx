'use client';
import { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children: ReactNode;
}

const VARIANT_STYLES: Record<string, string> = {
  primary: 'background:var(--accent);color:#fff;',
  secondary: 'background:var(--bg-card);color:var(--text-primary);border:1px solid var(--border);',
  ghost: 'background:transparent;color:var(--text-secondary);',
  danger: 'background:var(--red-bg, rgba(239,68,68,0.1));color:var(--red);border:1px solid rgba(239,68,68,0.2);',
};

const SIZE_STYLES: Record<string, string> = {
  sm: 'padding:6px 12px;font-size:13px;',
  md: 'padding:10px 20px;font-size:14px;',
  lg: 'padding:14px 28px;font-size:16px;',
};

export default function Button({ variant = 'primary', size = 'md', loading, children, disabled, style, ...props }: ButtonProps) {
  const base = `display:inline-flex;align-items:center;gap:8px;border-radius:8px;font-family:inherit;font-weight:500;cursor:pointer;border:none;transition:opacity 0.15s;${VARIANT_STYLES[variant]}${SIZE_STYLES[size]}`;
  return (
    <button
      {...props}
      disabled={disabled || loading}
      style={{ ...Object.fromEntries(base.split(';').filter(Boolean).map(s => s.split(':').map(x => x.trim()) as [string, string])), opacity: disabled || loading ? 0.6 : 1, cursor: disabled || loading ? 'not-allowed' : 'pointer', ...style }}
    >
      {loading && <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />}
      {children}
    </button>
  );
}