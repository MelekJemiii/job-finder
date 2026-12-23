const PATHS = {
  check: 'M4 12.5l5 5L20 6.500',
  x: 'M5 5l14 14M19 5L5 19',
  mail: 'M3 6h18v12H3zM3 7l9 7 9-7',
  bell: 'M6 17V11a6 6 0 0112 0v6l2 2H4zM10 21h4',
  clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5.500l3.500 2',
  mic: 'M12 15a3.500 3.500 0 003.500-3.500v-5a3.500 3.500 0 00-7 0v5A3.500 3.500 0 0012 15zM5 11.500a7 7 0 0014 0M12 18.500V22',
  lock: 'M5 11h14v9H5zM8 11V8a4 4 0 018 0v3',
  plus: 'M12 5v14M5 12h14',
  globe: 'M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c3 3 3.500 6 3.500 9s-.5 6-3.500 9c-3-3-3.500-6-3.500-9S9 6 12 3z',
  link: 'M10 14a4 4 0 005.700 0l3-3a4 4 0 00-5.700-5.700l-1 1M14 10a4 4 0 00-5.700 0l-3 3a4 4 0 005.700 5.700l1-1',
  cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  pin: 'M12 21c5-6 7-8.500 7-12a7 7 0 10-14 0c0 3.500 2 6 7 12zM12 11.500a2.500 2.500 0 100-5 2.500 2.500 0 000 5z',
  list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4.500 3.500-7 8-7s8 2.500 8 7',
  save: 'M12 4v12M7 11l5 5 5-5M4 20h16',
  up: 'M12 16V4M7 9l5-5 5 5M4 16v4h16v-4',
} as const;
export type IconName = keyof typeof PATHS;

export default function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
