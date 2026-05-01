'use client';
import { useEffect, useState } from 'react';

interface MatchScoreBarProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
}

const SIZES = { sm: 100, md: 140, lg: 180 };

export default function MatchScoreBar({ score, size = 'md' }: MatchScoreBarProps) {
  const [animated, setAnimated] = useState(false);
  useEffect(() => { const t = setTimeout(() => setAnimated(true), 100); return () => clearTimeout(t); }, []);

  const dim = SIZES[size];
  const R = dim * 0.38;
  const cx = dim / 2;
  const cy = dim / 2;
  const totalAngle = 240;
  const startAngle = -210;
  const color = score >= 70 ? 'var(--green)' : score >= 40 ? 'var(--yellow)' : 'var(--red)';

  const toRad = (d: number) => (d * Math.PI) / 180;
  const arcPath = (pct: number) => {
    const sweep = totalAngle * (animated ? pct / 100 : 0);
    const s = toRad(startAngle), e = toRad(startAngle + sweep);
    const x1 = cx + R * Math.cos(s), y1 = cy + R * Math.sin(s);
    const x2 = cx + R * Math.cos(e), y2 = cy + R * Math.sin(e);
    const large = sweep > 180 ? 1 : 0;
    return `M ${x1} ${y1} A ${R} ${R} 0 ${large} 1 ${x2} ${y2}`;
  };
  const trackPath = () => {
    const s = toRad(startAngle), e = toRad(startAngle + totalAngle);
    const x1 = cx + R * Math.cos(s), y1 = cy + R * Math.sin(s);
    const x2 = cx + R * Math.cos(e), y2 = cy + R * Math.sin(e);
    return `M ${x1} ${y1} A ${R} ${R} 0 1 1 ${x2} ${y2}`;
  };

  return (
    <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center' }}>
      <svg width={dim} height={dim * 0.75} viewBox={`0 0 ${dim} ${dim}`} style={{ overflow: 'visible' }}>
        <path d={trackPath()} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={dim * 0.055} strokeLinecap="round" />
        <path d={arcPath(score)} fill="none" stroke={color} strokeWidth={dim * 0.055} strokeLinecap="round" style={{ transition: 'all 1.2s cubic-bezier(0.34,1.56,0.64,1)' }} />
        <text x={cx} y={cy - 2} textAnchor="middle" fill={color} fontSize={dim * 0.18} fontWeight="800" fontFamily="Syne, sans-serif">{score}</text>
        <text x={cx} y={cy + dim * 0.13} textAnchor="middle" fill="var(--text-muted)" fontSize={dim * 0.09} fontFamily="DM Sans, sans-serif">Match</text>
      </svg>
    </div>
  );
}