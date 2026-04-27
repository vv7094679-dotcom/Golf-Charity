'use client';
import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();
  const plan   = params.get('plan') || 'monthly';

  const [step, setStep]     = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState('');

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    confirm_password: '',
    plan: plan as 'monthly' | 'yearly',
    charity_id: '',
    charity_percentage: 10,
  });

  const charities = [
    { id: 'c1', name: 'Macmillan Cancer Support', icon: '🎗️' },
    { id: 'c2', name: 'Age UK', icon: '💛' },
    { id: 'c3', name: 'Mind Mental Health', icon: '💜' },
    { id: 'c4', name: 'British Heart Foundation', icon: '❤️' },
    { id: 'c5', name: 'Alzheimer\'s Society', icon: '🔵' },
    { id: 'c6', name: 'NSPCC', icon: '🌟' },
  ];

  const set = (k: string, v: string | number) => setForm(f => ({ ...f, [k]: v }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (step < 3) { setStep(s => s + 1); return; }
    if (form.password !== form.confirm_password) { setError('Passwords do not match.'); return; }

    setLoading(true); setError('');
    try {
      const supabase = createClient();
      const { data, error: authErr } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: {
          data: {
            full_name: form.full_name,
            plan: form.plan,
            charity_id: form.charity_id,
            charity_percentage: form.charity_percentage,
          },
        },
      });
      if (authErr) throw authErr;

      // Redirect to Stripe checkout
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: form.plan, userId: data.user?.id }),
      });
      const { url } = await res.json();
      if (url) window.location.href = url;
      else router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  const steps = ['Your Details', 'Choose a Charity', 'Select Plan'];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem', background: 'var(--navy)' }}>
      {/* Logo */}
      <Link href="/" style={{ marginBottom: '2rem', fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '1.3rem', color: 'var(--white)' }}>
        Golf<span style={{ color: 'var(--green)' }}>Draw</span>
      </Link>

      {/* Step indicator */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', alignItems: 'center' }}>
        {steps.map((s, i) => (
          <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{
              width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: '0.8rem',
              background: i + 1 <= step ? 'var(--green)' : 'var(--navy-3)',
              color: i + 1 <= step ? 'var(--navy)' : 'var(--muted)',
              border: i + 1 === step ? '2px solid var(--green)' : '2px solid transparent',
            }}>{i + 1}</div>
            <span style={{ fontSize: '0.8rem', color: i + 1 === step ? 'var(--white)' : 'var(--muted)', display: step > 1 ? undefined : undefined }}>
              {s}
            </span>
            {i < steps.length - 1 && <div style={{ width: 32, height: 1, background: i + 1 < step ? 'var(--green)' : 'var(--border-2)' }} />}
          </div>
        ))}
      </div>

      <div className="glass-panel" style={{ width: '100%', maxWidth: 500, padding: '2.5rem' }}>
        <h2 style={{ marginBottom: '0.5rem', color: 'var(--white)' }}>{steps[step - 1]}</h2>
        <p style={{ marginBottom: '2rem', fontSize: '0.9rem' }}>
          {step === 1 && 'Create your GolfDraw account to get started.'}
          {step === 2 && 'Select a charity to receive your contribution.'}
          {step === 3 && 'Choose a subscription plan. You can change this anytime.'}
        </p>

        {error && (
          <div style={{ padding: '0.75rem 1rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius)', color: 'var(--red)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {step === 1 && (
            <>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input id="full_name" className="form-input" placeholder="John Smith" value={form.full_name} onChange={e => set('full_name', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input id="email" type="email" className="form-input" placeholder="john@example.com" value={form.email} onChange={e => set('email', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input id="password" type="password" className="form-input" placeholder="Minimum 8 characters" value={form.password} onChange={e => set('password', e.target.value)} required minLength={8} />
              </div>
              <div className="form-group">
                <label className="form-label">Confirm Password</label>
                <input id="confirm_password" type="password" className="form-input" placeholder="Repeat password" value={form.confirm_password} onChange={e => set('confirm_password', e.target.value)} required />
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                {charities.map(c => (
                  <button key={c.id} type="button" onClick={() => set('charity_id', c.id)} style={{
                    padding: '1rem', borderRadius: 'var(--radius)', border: `1px solid ${form.charity_id === c.id ? 'var(--green)' : 'var(--border-2)'}`,
                    background: form.charity_id === c.id ? 'rgba(0,255,136,0.08)' : 'var(--glass-2)',
                    color: 'var(--white)', cursor: 'pointer', textAlign: 'left', transition: 'all var(--transition)',
                  }}>
                    <div style={{ fontSize: '1.4rem', marginBottom: '0.35rem' }}>{c.icon}</div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 500 }}>{c.name}</div>
                  </button>
                ))}
              </div>
              <div className="form-group">
                <label className="form-label">Charity Contribution: <span style={{ color: 'var(--green)' }}>{form.charity_percentage}%</span></label>
                <input type="range" min={10} max={50} value={form.charity_percentage} onChange={e => set('charity_percentage', Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--green)' }} />
                <div className="form-hint">Minimum 10% — increase to give more</div>
              </div>
            </>
          )}

          {step === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[
                { id: 'monthly', label: 'Monthly', price: '₹9.99/mo', desc: 'Flexible, cancel anytime' },
                { id: 'yearly',  label: 'Yearly',  price: '₹99/yr',   desc: 'Save ₹21 — 2 months free', badge: 'Best Value' },
              ].map(p => (
                <button key={p.id} type="button" onClick={() => set('plan', p.id)} style={{
                  padding: '1.25rem', borderRadius: 'var(--radius)',
                  border: `1px solid ${form.plan === p.id ? 'var(--green)' : 'var(--border-2)'}`,
                  background: form.plan === p.id ? 'rgba(0,255,136,0.08)' : 'var(--glass-2)',
                  color: 'var(--white)', cursor: 'pointer', textAlign: 'left', transition: 'all var(--transition)',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                }}>
                  <div>
                    <div style={{ fontWeight: 600, marginBottom: '0.2rem' }}>{p.label}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{p.desc}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {p.badge && <span className="badge badge-gold" style={{ fontSize: '0.65rem' }}>{p.badge}</span>}
                    <span style={{ fontFamily: 'var(--font-head)', fontWeight: 700, color: form.plan === p.id ? 'var(--green)' : 'var(--white)' }}>{p.price}</span>
                  </div>
                </button>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
            {step > 1 && (
              <button type="button" onClick={() => setStep(s => s - 1)} className="btn btn-ghost" style={{ flex: 1 }}>
                ← Back
              </button>
            )}
            <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={loading}>
              {loading ? 'Processing…' : step < 3 ? 'Continue →' : 'Subscribe & Play'}
            </button>
          </div>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--muted)' }}>
          Already have an account?{' '}
          <Link href="/login" style={{ color: 'var(--green)' }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return <Suspense><SignupForm /></Suspense>;
}
