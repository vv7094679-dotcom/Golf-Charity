'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Charity } from '@/types';

export default function CharityPage() {
  const [charities, setCharities]     = useState<Charity[]>([]);
  const [selected,  setSelected]      = useState<string>('');
  const [pct,       setPct]           = useState(10);
  const [loading,   setLoading]       = useState(true);
  const [saving,    setSaving]        = useState(false);
  const [success,   setSuccess]       = useState('');
  const [donations, setDonations]     = useState<any[]>([]);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [charRes, profRes, donRes] = await Promise.all([
        supabase.from('charities').select('*').eq('is_active', true).order('name'),
        supabase.from('profiles').select('charity_id, charity_percentage').eq('id', user.id).single(),
        supabase.from('donations').select('*, charity:charities(name)').eq('user_id', user.id).order('created_at', { ascending: false }).limit(10),
      ]);
      setCharities(charRes.data || []);
      setSelected(profRes.data?.charity_id || '');
      setPct(profRes.data?.charity_percentage || 10);
      setDonations(donRes.data || []);
      setLoading(false);
    }
    load();
  }, []);

  async function handleSave() {
    setSaving(true); setSuccess('');
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from('profiles').update({ charity_id: selected, charity_percentage: pct }).eq('id', user.id);
    setSuccess('Charity preferences saved!');
    setSaving(false);
  }

  const selectedCharity = charities.find(c => c.id === selected);

  if (loading) return <div className="skeleton" style={{ height: 400, borderRadius: 'var(--radius-lg)' }} />;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h2 style={{ color: 'var(--white)', marginBottom: '0.3rem' }}>My Charity</h2>
        <p style={{ fontSize: '0.9rem' }}>Choose a charity and set how much of your subscription to contribute.</p>
      </div>

      {/* Current impact */}
      {selectedCharity && (
        <div className="card card-glow" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
          <div style={{
            width: 60, height: 60, borderRadius: '50%', background: 'rgba(0,255,136,0.1)',
            border: '1px solid rgba(0,255,136,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem',
          }}>💚</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '0.2rem' }}>CURRENTLY SUPPORTING</div>
            <h3 style={{ color: 'var(--white)', marginBottom: '0.2rem' }}>{selectedCharity.name}</h3>
            <div className="badge badge-green">{pct}% of your subscription</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Your total contribution</div>
            <div style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '1.5rem', color: 'var(--green)' }}>
              ₹{donations.reduce((sum, d) => sum + (d.amount || 0), 0).toFixed(2)}
            </div>
          </div>
        </div>
      )}

      {/* Contribution slider */}
      <div className="card">
        <h4 style={{ color: 'var(--white)', marginBottom: '1rem' }}>Contribution Percentage</h4>
        <div style={{ marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>Minimum 10%</span>
          <span style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: '1.1rem', color: 'var(--green)' }}>{pct}%</span>
        </div>
        <input type="range" min={10} max={50} value={pct} onChange={e => setPct(Number(e.target.value))}
          style={{ width: '100%', accentColor: 'var(--green)', marginBottom: '0.75rem' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--muted)' }}>
          <span>10% (min)</span><span>25%</span><span>50% (max)</span>
        </div>
        <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'rgba(0,255,136,0.05)', borderRadius: 'var(--radius)', fontSize: '0.85rem', color: 'var(--off-white)' }}>
          At {pct}%, <strong style={{ color: 'var(--green)' }}>₹{(9.99 * pct / 100).toFixed(2)}/month</strong> goes directly to your charity.
        </div>
      </div>

      {/* Charity selection */}
      <div className="card">
        <h4 style={{ color: 'var(--white)', marginBottom: '1.25rem' }}>Choose a Charity</h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '0.75rem' }}>
          {charities.map(c => (
            <button key={c.id} onClick={() => setSelected(c.id)} style={{
              padding: '1rem', borderRadius: 'var(--radius)',
              background: selected === c.id ? 'rgba(0,255,136,0.08)' : 'var(--glass-2)',
              border: `1px solid ${selected === c.id ? 'rgba(0,255,136,0.3)' : 'var(--border-2)'}`,
              color: 'var(--white)', cursor: 'pointer', textAlign: 'left', transition: 'all var(--transition)',
              display: 'flex', alignItems: 'center', gap: '0.75rem',
            }}>
              <div style={{
                width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
                background: selected === c.id ? 'rgba(0,255,136,0.15)' : 'var(--navy-3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem',
              }}>💚</div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{c.name}</div>
                {c.total_contributions > 0 && (
                  <div style={{ fontSize: '0.75rem', color: 'var(--green)', marginTop: '0.15rem' }}>
                    ₹{c.total_contributions.toLocaleString()} raised
                  </div>
                )}
              </div>
              {selected === c.id && <span style={{ marginLeft: 'auto', color: 'var(--green)', fontSize: '1.1rem' }}>✓</span>}
            </button>
          ))}
        </div>
      </div>

      {success && <div style={{ padding: '0.75rem 1rem', background: 'rgba(0,255,136,0.08)', border: '1px solid rgba(0,255,136,0.25)', borderRadius: 'var(--radius)', color: 'var(--green)', fontSize: '0.9rem' }}>{success}</div>}

      <button onClick={handleSave} className="btn btn-primary" disabled={saving || !selected} style={{ alignSelf: 'flex-start' }}>
        {saving ? 'Saving…' : 'Save Charity Preferences'}
      </button>

      {/* Donation history */}
      {donations.length > 0 && (
        <div className="card">
          <h4 style={{ color: 'var(--white)', marginBottom: '1.25rem' }}>Contribution History</h4>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Charity</th><th>Type</th><th>Amount</th></tr></thead>
              <tbody>
                {donations.map(d => (
                  <tr key={d.id}>
                    <td>{new Date(d.created_at).toLocaleDateString('en-GB')}</td>
                    <td>{d.charity?.name || '—'}</td>
                    <td><span className={`badge ${d.type === 'voluntary' ? 'badge-gold' : 'badge-green'}`} style={{ fontSize: '0.7rem' }}>{d.type === 'voluntary' ? 'Voluntary' : 'Subscription'}</span></td>
                    <td style={{ fontFamily: 'var(--font-head)', fontWeight: 700, color: 'var(--green)' }}>₹{(d.amount || 0).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
