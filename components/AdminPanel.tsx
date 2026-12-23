'use client';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { api, messageOf } from '@/lib/client';
import { formatSalary } from '@/lib/format';
import type { Job } from '@/types';
import JobForm from './JobForm';

export default function AdminPanel({ jobs }: { jobs: Job[] }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [editing, setEditing] = useState<Job | 'new' | null>(null);
  const [asking, setAsking] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const run = async (label: string, work: () => Promise<string>) => {
    setStatus(label);
    setError('');
    try {
      setStatus(await work());
      router.refresh();
    } catch (e) {
      setStatus('');
      setError(messageOf(e));
    }
  };
  const open = (job: Job | 'new') => {
    setEditing(job);
    dialog.current?.showModal();
  };

  return (
    <>
      <div className="page-head">
        <h1>Manage ads</h1>
        <div className="row">
          {(['remotive', 'arbeitnow'] as const).map((feed) => <button key={feed} className="btn" onClick={() => run('Importing, this can take a minute…', async () => `${(await api<{ count: number }>('import', 'POST', { feed })).count} ads imported from ${feed[0].toUpperCase() + feed.slice(1)}.`)}>{feed === 'remotive' ? 'Remote jobs from Remotive' : 'Jobs in Europe from Arbeitnow'}</button>)}
          <button className="btn btn-main" onClick={() => open('new')}>Add an ad</button>
        </div>
      </div>
      {status && <p role="status">{status}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      <div style={{ overflowX: 'auto', borderTop: '3px solid var(--blue)' }}>
        <table className="table">
          <thead><tr><th>Job</th><th className="hide-small">Place</th><th className="hide-small">Salary</th><th>Status</th><th /></tr></thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job._id}>
                <td><strong>{job.title}</strong><br />{job.company}</td>
                <td className="hide-small">{job.location}</td>
                <td className="hide-small">{formatSalary(job.salary)}</td>
                <td>{job.isActive ? 'Open' : 'Closed'}</td>
                <td>
                  <div className="row">
                    <button className="btn btn-small" onClick={() => open(job)} aria-label={`Edit ${job.title}`}>Edit</button>
                    <button
                      className="btn btn-small"
                      onBlur={() => setAsking('')}
                      onClick={() => (asking === job._id ? run('Deleting…', async () => (await api(`jobs/${job._id}`, 'DELETE'), 'Ad deleted.')) : setAsking(job._id))}
                    >
                      {asking === job._id ? 'Delete for good' : 'Delete'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dialog ref={dialog} aria-label={editing === 'new' ? 'Add an ad' : 'Edit the ad'} onClose={() => setEditing(null)}>
        {editing && (
          <JobForm
            job={editing === 'new' ? null : editing}
            onCancel={() => dialog.current?.close()}
            onSaved={() => {
              dialog.current?.close();
              setStatus('Ad saved.');
              router.refresh();
            }}
          />
        )}
      </dialog>
    </>
  );
}
