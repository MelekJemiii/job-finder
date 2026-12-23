'use client';
import Link from 'next/link';
import { useState } from 'react';
import { api, messageOf } from '@/lib/client';

export default function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const isNew = mode === 'register';
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setError('');
    try {
      await api(`auth/${mode}`, 'POST', values);
      window.location.href = isNew ? '/profile' : '/jobs'; // a full load, so that nothing cached from before stays
    } catch (err) {
      setError(messageOf(err));
      setBusy(false);
    }
  };

  return (
    <>
      <header className="masthead"><div className="wrap"><Link href="/" className="logo">Job Finder</Link></div></header>
      <main className="wrap">
        <form className="sign stack" onSubmit={submit}>
          <h1>{isNew ? 'Create your account' : 'Sign in'}</h1>
          {isNew && <label className="field">Name<input className="input" name="name" autoComplete="name" required minLength={2} /></label>}
          <label className="field">E-mail<input className="input" name="email" type="email" autoComplete="email" required /></label>
          <label className="field">Password<input className="input" name="password" type="password" autoComplete={isNew ? 'new-password' : 'current-password'} required minLength={isNew ? 8 : 1} /></label>
          {isNew && <p className="soft">At least 8 characters.</p>}
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn btn-main" disabled={busy}>{isNew ? 'Create my account' : 'Sign in'}</button>
          <p>{isNew ? <>Already have an account? <Link href="/login">Sign in</Link></> : <>New here? <Link href="/register">Create an account</Link></>}</p>
        </form>
      </main>
    </>
  );
}
