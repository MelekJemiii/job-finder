'use client';
import { useState } from 'react';

const HOME = { x: 330, y: 330 };
// Example places. "min" is the trip from the red pin.
const PINS = [
  { x: 410, y: 246, min: 12, name: 'City Library' },
  { x: 236, y: 398, min: 14, name: 'Studio Nord' },
  { x: 470, y: 398, min: 24, name: 'Harbour Software' },
  { x: 214, y: 216, min: 27, name: 'Paper Kite' },
  { x: 604, y: 236, min: 46, name: 'Green Meter' },
  { x: 508, y: 104, min: 52, name: 'Pocket Clinic' },
];
const RADIUS = { 15: 118, 30: 188, 60: 356 } as const;

export default function HomeMap() {
  const [max, setMax] = useState<keyof typeof RADIUS>(30);
  const kept = PINS.filter((p) => p.min <= max).length;
  return (
    <section className="maprow">
      <svg viewBox="0 0 760 620" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Drawing of a town with ${kept} jobs inside the circle`}>
        <path fill="#e3edf6" d="M0 0h760v620H0z" />
        <path fill="#cfe4cc" d="M560 330q90-50 200-20v200q-130 40-210-40zM0 60q80-40 150 20t10 120L0 230z" />
        <path fill="none" stroke="#a9cdf0" strokeWidth="44" d="M-20 520q160-60 230-10t210-60 90-210 90-260" />
        <g fill="none" stroke="#fff" strokeWidth="13"><path d="M-10 330h780M330-10v640M60-10l520 640M-10 160l780 90M610-10L420 630" /><path strokeWidth="7" d="M-10 450l780-60M160-10v640M-10 90h780M700-10L560 630M-10 260l340 370" /></g>
        <circle cx={HOME.x} cy={HOME.y} r={RADIUS[max]} fill="#ffd23e" fillOpacity="0.32" stroke="#c98a00" strokeWidth="3" style={{ transition: 'r 0.35s cubic-bezier(0.3, 0.9, 0.4, 1)' }} />
        {[...PINS.map((p) => ({ ...p, color: p.min <= max ? '#0e2f52' : '#8a9db2' })), { ...HOME, name: 'You', color: '#c4261d', min: 0 }].map((p) => (
          <g key={p.name} transform={`translate(${p.x} ${p.y})`}>
            <path d="M0 0c-10-15-19-24-19-36a19 19 0 0 1 38 0c0 12-9 21-19 36z" fill={p.color} />
            <circle cy="-36" r="7" fill="#fff" />
            <text y="24" textAnchor="middle" fontSize="19" fontWeight="700" fill="#0e2f52" stroke="#e3edf6" strokeWidth="6" paintOrder="stroke">{p.name}</text>
          </g>
        ))}
      </svg>
      <div className="paper-text">
        <h2>The trip counts</h2>
        <p style={{ fontSize: '1.375rem' }}>A great job an hour away is a different job. See the way there on a real map, and hide what is too far.</p>
        <div className="row" role="group" aria-label="Longest trip">
          {([15, 30, 60] as const).map((m) => <button key={m} className={`btn ${m === max ? 'btn-main' : 'btn-navy'}`} aria-pressed={m === max} onClick={() => setMax(m)}>{m === 60 ? '1 hour' : `${m} min`}</button>)}
        </div>
        <p role="status"><strong>{max === 60 ? 'An hour' : `${max} minutes`} by bike or train</strong> keeps {kept} of these {PINS.length} example jobs.</p>
      </div>
    </section>
  );
}
