'use client';
import { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';
import { showTrip } from '@/lib/travel';
import type { Match, Point } from '@/types';

/** The jobs on a real map. The tiles come from OpenStreetMap, only once this is on the screen. */
export default function JobMap({ matches, home, height }: { matches: Match[]; home: Point | null; height?: number }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let gone = false;
    let remove = () => {};
    import('leaflet').then(({ default: L }) => {
      if (gone || !box.current) return;
      const map = L.map(box.current, { scrollWheelZoom: false });
      remove = () => map.remove();
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
      const icon = (kind: string, text: string) => L.divIcon({ className: '', iconSize: [42, 42], iconAnchor: [21, 50], popupAnchor: [0, -48], html: `<div class="marker ${kind}"><span>${text}</span></div>` });
      const places: Point[] = [];
      if (home) {
        places.push(home);
        L.marker(home, { icon: icon('marker-home', 'You'), title: 'Home' }).addTo(map);
      }
      for (const m of matches) {
        if (!m.job.point) continue;
        places.push(m.job.point);
        // Built as elements, never as HTML: titles come from other people.
        const popup = document.createElement('div');
        const link = document.createElement('a');
        link.href = `/jobs/${m.job._id}`;
        link.textContent = m.job.title;
        popup.append(link, document.createElement('br'), `${m.job.company}${m.trip === null ? '' : `, ${showTrip(m.trip)}`}`);
        L.marker(m.job.point, { icon: icon(m.top ? 'marker-go' : '', String(m.score)), title: `${m.job.title}, ${m.score}% fit` }).addTo(map).bindPopup(popup);
      }
      if (places.length > 1) map.fitBounds(L.latLngBounds(places), { padding: [50, 50], maxZoom: 13 });
      else map.setView(places[0] ?? [46.6, 4], places.length ? 12 : 4);
    });
    return () => {
      gone = true;
      remove();
    };
  }, [matches, home]);
  return <div ref={box} className="map" style={height ? { height } : undefined} role="region" aria-label="Map of the jobs" />;
}
