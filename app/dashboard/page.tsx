



'use client';
import { useEffect, useState } from 'react';
import JobList from '@/components/jobs/JobList';
import Button from '@/components/ui/Button';
import { useToast } from '@/components/Toast';
import { IJobWithScore } from '@/types/job';

export default function DashboardPage() {
  const [matches, setMatches] = useState<IJobWithScore[]>([]);
  const [loading, setLoading] = useState(true);
  const [alertLoading, setAlertLoading] = useState(false);
  const toast = useToast();

  useEffect(() => {
    fetch('/api/match').then(async (res) => {
      const { data } = await res.json();
      setMatches(data || []);
    }).finally(() => setLoading(false));
  }, []);

  const sendAlerts = async () => {
    setAlertLoading(true);
    try {
      const res = await fetch('/api/alerts', { method: 'POST' });
      const { message, error } = await res.json();
      toast(error || message, error ? 'error' : 'success');
    } catch {
      toast('Failed to send alerts', 'error');
    } finally {
      setAlertLoading(false);
    }
  };

  const highMatches = matches.filter((m) => m.isHighMatch).length;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 6 }}>Recommended for You</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
            {loading ? 'Finding matches…' : `${matches.length} jobs matched · ${highMatches} high matches (70%+)`}
          </p>
        </div>
        <Button variant="secondary" onClick={sendAlerts} loading={alertLoading}>
          📧 Send Email Alerts
        </Button>
      </div>
      {!loading && matches.length === 0 && (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: 40, textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>👤</div>
          <h3 style={{ fontSize: 18, marginBottom: 8 }}>Complete your profile to see matches</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Add your skills and preferred location to get personalized job recommendations.</p>
        </div>
      )}
      <JobList jobs={matches} loading={loading} emptyMessage="No job matches yet. Update your profile to improve results." />
    </div>
  );
}