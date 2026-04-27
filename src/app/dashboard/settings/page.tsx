'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Profile } from '@/types';

export default function SettingsPage() {
  const [profile,  setProfile]  = useState<Profile | null>(null);
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [success,  setSuccess]  = useState('');
  const [error,    setError]    = useState('');
  const [form,     setForm]     = useState({ full_name: '', phone: '' });
  const [pwForm,   setPwForm]   = useState({ current: '', newPw: '', confirm: '' });
  const [pwError,  setPwError]  = useState('');
  const [pwSuccess,setPwSuccess]= useState('');

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      setProfile(data);
      setForm({ full_name: data?.full_name || '', phone: data?.phone || '' });
      setLoading(false);
    }
    load();
  }, []);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault(); setSaving(true); setError(''); setSuccess('');
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { error: err } = await supabase.from('profiles').update({ full_name: form.full_name, phone: form.phone, updated_at: new Date().toISOString() }).eq('id', user.id);
    if (err) setError(err.message);
    else setSuccess('Profile updated successfully.');
    setSaving(false);
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault(); setPwError(''); setPwSuccess('');
    if (pwForm.newPw !== pwForm.confirm) { setPwError('Passwords do not match.'); return; }
    if (pwForm.newPw.length < 8) { setPwError('Password must be at least 8 characters.'); return; }
    const supabase = createClient();
    const { error: err } = await supabase.auth.updateUser({ password: pwForm.newPw });
    if (err) setPwError(err.message);
    else { setPwSuccess('Password changed successfully.'); setPwForm({ current: '', newPw: '', confirm: '' }); }
  }

  async function manageBilling() {
    const res = await fetch('/api/stripe/portal', { method: 'POST' });
    const { url } = await res.json();
    if (url) window.location.href = url;
  }

  if (loading) return <div className="skeleton" style={{ height: 400, borderRadius: 'var(--radius-lg)' }} />;

  const subColor = profile?.subscription_status === 'active' ? 'var(--green)' : 'var(--red)';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: 700 }}>
      <div>
        <h2 style={{ color: 'var(--white)', marginBottom: '0.3rem' }}>Settings</h2>
        <p style={{ fontSize: '0.9rem' }}>Manage your profile, password, and subscription.</p>
      </div>

      {/* Subscription status */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h4 style={{ color: 'var(--white)', marginBottom: '0.5rem' }}>Subscription</h4>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <span className={`badge ${profile?.subscription_status === 'active' ? 'badge-green' : 'badge-red'}`} style={{ textTransform: 'capitalize' }}>
                {profile?.subscription_status || 'inactive'}
              </span>
              {profile?.subscription_plan && (
                <span style={{ fontSize: '0.85rem', color: 'var(--muted)', textTransform: 'capitalize' }}>{profile.subscription_plan} plan</span>
              )}
              {profile?.subscription_end_date && (
                <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                  Renews: {new Date(profile.subscription_end_date).toLocaleDateString('en-GB')}
                </span>
              )}
            </div>
          </div>
          <button onClick={manageBilling} className="btn btn-ghost btn-sm">
            Manage Billing →
          </button>
        </div>
      </div>

      {/* Profile form */}
      <div className="card">
        <h4 style={{ color: 'var(--white)', marginBottom: '1.25rem' }}>Profile Details</h4>
        {error   && <div style={{ padding: '0.75rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius)', color: 'var(--red)', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</div>}
        {success && <div style={{ padding: '0.75rem', background: 'rgba(0,255,136,0.08)', border: '1px solid rgba(0,255,136,0.25)', borderRadius: 'var(--radius)', color: 'var(--green)', marginBottom: '1rem', fontSize: '0.9rem' }}>{success}</div>}

        <form onSubmit={saveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-input" value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))} required />
          </div>
          <div className="form-group">
            <label className="form-label">Phone (optional)</label>
            <input className="form-input" type="tel" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+44 7700 900000" />
          </div>
          <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }} disabled={saving}>
            {saving ? 'Saving…' : 'Save Profile'}
          </button>
        </form>
      </div>

      {/* Password */}
      <div className="card">
        <h4 style={{ color: 'var(--white)', marginBottom: '1.25rem' }}>Change Password</h4>
        {pwError   && <div style={{ padding: '0.75rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius)', color: 'var(--red)', marginBottom: '1rem', fontSize: '0.9rem' }}>{pwError}</div>}
        {pwSuccess && <div style={{ padding: '0.75rem', background: 'rgba(0,255,136,0.08)', border: '1px solid rgba(0,255,136,0.25)', borderRadius: 'var(--radius)', color: 'var(--green)', marginBottom: '1rem', fontSize: '0.9rem' }}>{pwSuccess}</div>}

        <form onSubmit={changePassword} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input type="password" className="form-input" placeholder="Minimum 8 characters" value={pwForm.newPw} onChange={e => setPwForm(f => ({ ...f, newPw: e.target.value }))} required />
          </div>
          <div className="form-group">
            <label className="form-label">Confirm New Password</label>
            <input type="password" className="form-input" placeholder="Repeat new password" value={pwForm.confirm} onChange={e => setPwForm(f => ({ ...f, confirm: e.target.value }))} required />
          </div>
          <button type="submit" className="btn btn-ghost" style={{ alignSelf: 'flex-start' }}>Change Password</button>
        </form>
      </div>
    </div>
  );
}
