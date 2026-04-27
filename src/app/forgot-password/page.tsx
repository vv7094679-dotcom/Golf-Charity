'use client';
import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

export default function ForgotPasswordPage() {
  const [email,   setEmail]   = useState('');
  const [sent,    setSent]    = useState(false);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setError('');
    const supabase = createClient();
    const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (err) setError(err.message);
    else setSent(true);
    setLoading(false);
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem', background: 'var(--navy)' }}>
      <Link href="/" style={{ marginBottom: '2rem', fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '1.3rem', color: 'var(--white)' }}>
        Golf<span style={{ color: 'var(--green)' }}>Draw</span>
      </Link>
      <div className="glass-panel" style={{ width: '100%', maxWidth: 400, padding: '2.5rem' }}>
        {sent ? (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📧</div>
            <h3 style={{ color: 'var(--white)', marginBottom: '0.75rem' }}>Check your inbox</h3>
            <p style={{ marginBottom: '1.5rem' }}>We've sent a password reset link to <strong style={{ color: 'var(--green)' }}>{email}</strong></p>
            <Link href="/login" className="btn btn-ghost btn-full">Back to Login</Link>
          </div>
        ) : (
          <>
            <h2 style={{ color: 'var(--white)', marginBottom: '0.5rem' }}>Reset Password</h2>
            <p style={{ marginBottom: '2rem', fontSize: '0.9rem' }}>Enter your email and we'll send a reset link.</p>
            {error && <div style={{ padding: '0.75rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius)', color: 'var(--red)', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</div>}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input type="email" className="form-input" value={email} onChange={e => setEmail(e.target.value)} required placeholder="john@example.com" />
              </div>
              <button type="submit" className="btn btn-primary btn-full" disabled={loading}>{loading ? 'Sending…' : 'Send Reset Link'}</button>
            </form>
            <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--muted)' }}>
              <Link href="/login" style={{ color: 'var(--green)' }}>← Back to Login</Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
