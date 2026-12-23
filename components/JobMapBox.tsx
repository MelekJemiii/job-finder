'use client';
import dynamic from 'next/dynamic';
import { useMemo } from 'react';
import type { Match, Point } from '@/types';

const JobMap = dynamic(() => import('./JobMap'), { ssr: false, loading: () => <div className="map" style={{ height: 260 }} /> });

export default function JobMapBox({ match, home }: { match: Match; home: Point }) {
  const list = useMemo(() => [match], [match]);
  return <JobMap matches={list} home={home} height={260} />;
}
