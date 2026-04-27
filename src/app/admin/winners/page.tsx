'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function AdminWinnersPage() {
  const [verifications, setVerifications] = useState<any[]>([]);
  const [loading,       setLoading]       = useState(true);
  const [filter,        setFilter]        = useState('pending');

  useEffect(() => { loadVerifications(); }, [filter]);

  async function loadVerifications() {
    setLoading(true);
    const supabase = createClient();
    let q = supabase.from('winner_verifications')
      .select('*, draw_entry:draw_entries(*, draw:draws(*)), profile:profiles(full_name)')
      .order('submitted_at', { ascending: false });
    if (filter !== 'all') q = q.eq('status', filter);
    const { data } = await q;
    setVerifications(data || []);
    setLoading(false);
  }

  async function updateVerification(id: string, status: 'approved' | 'rejected', notes?: string) {
    const supabase = createClient();
    await supabase.from('winner_verifications').update({
      status, admin_notes: notes || null, reviewed_at: new Date().toISOString(),
    }).eq('id', id);
    loadVerifications();
  }

  async function markPaid(id: string) {
    const supabase = createClient();
    await supabase.from('winner_verifications').update({ payout_status: 'paid', paid_at: new Date().toISOString() }).eq('id', id);
    loadVerifications();
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h2 style={{ color: 'var(--white)', marginBottom: '0.3rem' }}>Winner Verification</h2>
        <p style={{ fontSize: '0.9rem' }}>Review winner proof submissions and manage payouts.</p>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {['pending', 'approved', 'rejected', 'all'].map(f => (
          <button key={f} onClick={() => setFilter(f)} className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-ghost'}`} style={{ textTransform: 'capitalize' }}>
            {f}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 100, borderRadius: 'var(--radius-lg)' }} />)
        ) : verifications.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🏆</div>
            <p>No {filter === 'all' ? '' : filter} verifications found.</p>
          </div>
        ) : verifications.map(v => {
          const entry = v.draw_entry;
          const tierLabel = entry?.prize_tier === 5 ? 'Jackpot' : entry?.prize_tier === 4 ? '4-Match' : '3-Match';
          const tierBadge = entry?.prize_tier === 5 ? 'badge-gold' : entry?.prize_tier === 4 ? 'badge-green' : 'badge-blue';

          return (
            <div key={v.id} className="card" style={{ border: v.status === 'pending' ? '1px solid rgba(255,184,0,0.25)' : 'var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--white)', marginBottom: '0.3rem' }}>
                    {v.profile?.full_name || 'Unknown User'}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {entry?.prize_tier && <span className={`badge ${tierBadge}`} style={{ fontSize: '0.7rem' }}>{tierLabel}</span>}
                    <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                      Prize: <strong style={{ color: 'var(--gold)', fontFamily: 'var(--font-head)' }}>₹{(entry?.prize_amount || 0).toFixed(2)}</strong>
                    </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                      Draw: {entry?.draw ? new Date(entry.draw.draw_month).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : '—'}
                    </span>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span className={`badge ${v.status === 'pending' ? 'badge-gold' : v.status === 'approved' ? 'badge-green' : 'badge-red'}`} style={{ textTransform: 'capitalize', marginBottom: '0.4rem', display: 'block' }}>
                    {v.status}
                  </span>
                  <span className={`badge ${v.payout_status === 'paid' ? 'badge-green' : 'badge-muted'}`} style={{ fontSize: '0.65rem', textTransform: 'capitalize' }}>
                    Payout: {v.payout_status}
                  </span>
                </div>
              </div>

              {/* Proof */}
              {v.proof_url && (
                <div style={{ marginBottom: '1rem', padding: '0.75rem', background: 'var(--glass-2)', borderRadius: 'var(--radius)', fontSize: '0.85rem' }}>
                  <a href={v.proof_url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--green)' }}>
                    📎 View Proof Document
                  </a>
                </div>
              )}

              {v.admin_notes && (
                <div style={{ marginBottom: '1rem', fontSize: '0.82rem', color: 'var(--muted)', fontStyle: 'italic' }}>
                  Notes: {v.admin_notes}
                </div>
              )}

              {/* Actions */}
              {v.status === 'pending' && (
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button className="btn btn-primary btn-sm" onClick={() => updateVerification(v.id, 'approved')}>
                    ✓ Approve
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => {
                    const notes = prompt('Rejection reason (optional):');
                    updateVerification(v.id, 'rejected', notes || undefined);
                  }}>
                    ✗ Reject
                  </button>
                </div>
              )}
              {v.status === 'approved' && v.payout_status === 'pending' && (
                <button className="btn btn-gold btn-sm" onClick={() => markPaid(v.id)}>
                  💰 Mark as Paid
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
