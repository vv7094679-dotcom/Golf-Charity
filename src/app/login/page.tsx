'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const router  = useRouter();
  const [email, setEmail]     = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const supabase = createClient();
      const { error: authErr } = await supabase.auth.signInWithPassword({ email, password });
      if (authErr) throw authErr;
      router.push('/dashboard');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem', background: 'var(--navy)' }}>
      <Link href="/" style={{ marginBottom: '2rem', fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '1.3rem', color: 'var(--white)' }}>
        Golf<span style={{ color: 'var(--green)' }}>Draw</span>
      </Link>

      <div className="glass-panel" style={{ width: '100%', maxWidth: 420, padding: '2.5rem' }}>
        <h2 style={{ marginBottom: '0.5rem', color: 'var(--white)' }}>Welcome back</h2>
        <p style={{ marginBottom: '2rem', fontSize: '0.9rem' }}>Sign in to your GolfDraw account.</p>

        {error && (
          <div style={{ padding: '0.75rem 1rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius)', color: 'var(--red)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input id="login-email" type="email" className="form-input" placeholder="john@example.com"
              value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input id="login-password" type="password" className="form-input" placeholder="Your password"
              value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          <div style={{ textAlign: 'right', marginTop: '-0.75rem' }}>
            <Link href="/forgot-password" style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
              Forgot password?
            </Link>
          </div>
          <button id="login-submit" type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        {/* Admin login hint */}
        <div style={{ marginTop: '1.5rem', padding: '0.75rem', background: 'rgba(255,184,0,0.06)', border: '1px solid rgba(255,184,0,0.15)', borderRadius: 'var(--radius)', fontSize: '0.8rem', color: 'var(--muted)' }}>
          <strong style={{ color: 'var(--gold)' }}>Admin?</strong> Use your admin credentials — you will be redirected to the admin panel automatically.
        </div>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--muted)' }}>
          No account yet?{' '}
          <Link href="/signup" style={{ color: 'var(--green)' }}>Subscribe now</Link>
        </p>
      </div>
    </div>
  );
}
