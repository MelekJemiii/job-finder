import { ImageResponse } from 'next/og';

export const alt = 'Job Finder: where do you work next?';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const JOBS = [['100', 'Front-end developer', 'Boarding'], [' 83', 'Full-stack developer', 'Boarding'], [' 62', 'Mobile developer', '1 skill short']];

/** The picture that appears when someone shares a link to the site. */
export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#0e2f52', color: '#fff', padding: '56px 64px 0' }}>
        <div style={{ fontSize: 34, fontWeight: 700 }}>Job Finder</div>
        <div style={{ fontSize: 104, letterSpacing: -5, lineHeight: 1, marginTop: 22, fontWeight: 700 }}>Where do you work next?</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, background: '#08203a', borderRadius: 24, padding: 20, marginTop: 44 }}>
          {JOBS.map(([score, title, status]) => (
            <div key={title} style={{ display: 'flex', alignItems: 'center', gap: 28, background: '#0e2f52', borderRadius: 10, padding: '12px 20px', fontSize: 38 }}>
              <div style={{ display: 'flex', gap: 5 }}>{score.split('').map((d, i) => <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 46, height: 62, borderRadius: 8, background: '#131c26', color: status === 'Boarding' ? '#ffd23e' : '#fff', fontSize: 46 }}>{d.trim()}</div>)}</div>
              <div style={{ display: 'flex', flex: 1 }}>{title}</div>
              <div style={{ display: 'flex', color: status === 'Boarding' ? '#ffd23e' : '#b9d0e8' }}>{status}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    size
  );
}
