interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  rounded?: boolean;
}

export default function Skeleton({ width = '100%', height = 20, rounded = false }: SkeletonProps) {
  return (
    <div style={{
      width, height, borderRadius: rounded ? 9999 : 8,
      background: 'linear-gradient(90deg,var(--bg-card) 25%,var(--bg-card-hover,#161820) 50%,var(--bg-card) 75%)',
      backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite',
    }} />
  );
}

export function SkeletonCard() {
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: 24 }}>
      <Skeleton height={20} width="60%" />
      <div style={{ marginTop: 12 }}><Skeleton height={14} width="40%" /></div>
      <div style={{ marginTop: 16 }}><Skeleton height={14} /></div>
      <div style={{ marginTop: 8 }}><Skeleton height={14} width="80%" /></div>
    </div>
  );
}

export function SkeletonText({ lines = 3 }: { lines?: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} height={14} width={i === lines - 1 ? '60%' : '100%'} />
      ))}
    </div>
  );
}