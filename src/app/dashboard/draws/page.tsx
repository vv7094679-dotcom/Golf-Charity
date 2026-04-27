'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { DrawEntry } from '@/types';

export default function DrawsPage() {
  const [entries, setEntries] = useState<DrawEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from('draw_entries')
        .select('*, draw:draws(*), verification:winner_verifications(*)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      setEntries(data || []);
      setLoading(false);
    }
    load();
  }, []);

  const tierLabel = (t: number | null) => {
    if (t === 5) return { label: 'JACKPOT', badge: 'badge-gold' };
    if (t === 4) return { label: 'MAJOR WIN', badge: 'badge-green' };
    if (t === 3) return { label: 'MINOR WIN', badge: 'badge-blue' };
    return null;
  };

  const totalWon = entries.reduce((sum, e) => sum + (e.prize_amount || 0), 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h2 style={{ color: 'var(--white)', marginBottom: '0.3rem' }}>Draw History</h2>
        <p style={{ fontSize: '0.9rem' }}>Every monthly draw you've participated in.</p>
      </div>

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem' }}>
        {[
          { label: 'Total Draws', value: entries.length, color: 'var(--blue)' },
          { label: 'Times Won', value: entries.filter(e => e.is_winner).length, color: 'var(--green)' },
          { label: 'Total Winnings', value: `₹${totalWon.toFixed(2)}`, color: 'var(--gold)' },
          { label: 'Best Match', value: entries.reduce((max, e) => Math.max(max, e.match_count || 0), 0), color: 'var(--purple)' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <span className="stat-label">{s.label}</span>
            <span style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '1.6rem', color: s.color }}>{s.value}</span>
          </div>
        ))}
      </div>

      {/* Entries list */}
      <div className="card">
        <h4 style={{ color: 'var(--white)', marginBottom: '1.25rem' }}>Draw Entries</h4>
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 80, borderRadius: 'var(--radius)' }} />)}
          </div>
        ) : entries.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 0' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🎯</div>
            <p>No draw entries yet — they appear here after each monthly draw.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {entries.map(e => {
              const tier = tierLabel(e.prize_tier);
              const draw = (e as any).draw;
              return (
                <div key={e.id} style={{
                  padding: '1rem 1.25rem', borderRadius: 'var(--radius-lg)',
                  background: e.is_winner ? 'rgba(0,255,136,0.04)' : 'var(--glass-2)',
                  border: `1px solid ${e.is_winner ? 'rgba(0,255,136,0.2)' : 'var(--border)'}`,
                  display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap',
                }}>
                  {/* Draw month */}
                  <div style={{ minWidth: 90 }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: '0.2rem' }}>DRAW</div>
                    <div style={{ fontWeight: 600, color: 'var(--white)', fontSize: '0.9rem' }}>
                      {draw ? new Date(draw.draw_month).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : '—'}
                    </div>
                  </div>

                  {/* Your numbers */}
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: '0.35rem' }}>YOUR NUMBERS</div>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      {(e.user_numbers || []).map((n, i) => {
                        const matched = draw?.drawn_numbers?.includes(n);
                        return (
                          <span key={i} style={{
                            width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: '0.8rem',
                            background: matched ? 'linear-gradient(135deg, var(--green), var(--green-dim))' : 'var(--navy-3)',
                            color: matched ? 'var(--navy)' : 'var(--muted)',
                          }}>{n}</span>
                        );
                      })}
                    </div>
                  </div>

                  {/* Drawn numbers */}
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: '0.35rem' }}>DRAWN</div>
                    <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                      {(draw?.drawn_numbers || []).map((n: number, i: number) => (
                        <span key={i} style={{
                          width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: '0.75rem',
                          background: 'rgba(255,184,0,0.15)', color: 'var(--gold)', border: '1px solid rgba(255,184,0,0.25)',
                        }}>{n}</span>
                      ))}
                    </div>
                  </div>

                  {/* Result */}
                  <div style={{ textAlign: 'right', minWidth: 100 }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: '0.25rem' }}>MATCHES: {e.match_count || 0}</div>
                    {tier ? (
                      <>
                        <span className={`badge ${tier.badge}`} style={{ fontSize: '0.7rem' }}>{tier.label}</span>
                        <div style={{ fontFamily: 'var(--font-head)', fontWeight: 800, color: 'var(--gold)', fontSize: '1rem', marginTop: '0.25rem' }}>
                          ₹{(e.prize_amount || 0).toFixed(2)}
                        </div>
                      </>
                    ) : (
                      <span className="badge badge-muted" style={{ fontSize: '0.7rem' }}>No Match</span>
                    )}
                  </div>

                  {/* Winner Verification Upload */}
                  {e.is_winner && (
                    <div style={{ width: '100%', marginTop: '1rem', padding: '1rem', background: 'rgba(0,255,136,0.05)', borderRadius: 'var(--radius)', border: '1px solid rgba(0,255,136,0.2)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--white)', fontSize: '0.9rem', marginBottom: '0.25rem' }}>Winner Verification Required</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Please upload a screenshot of your golf app showing these scores to claim your prize.</div>
                        </div>
                        {(() => {
                          const v = (e as any).verification?.[0];
                          if (!v) return null;
                          if (v.status === 'approved') return <span className="badge badge-green">✓ Verified & Approved</span>;
                          if (v.status === 'rejected') return <span className="badge badge-red">✗ Rejected. Please contact support.</span>;
                          if (v.proof_url) return <span className="badge badge-gold">⏳ Verification Pending</span>;
                          return (
                            <label className="btn btn-primary btn-sm" style={{ cursor: 'pointer' }}>
                              Upload Proof
                              <input type="file" accept="image/*" style={{ display: 'none' }} onChange={async (evt) => {
                                const file = evt.target.files?.[0];
                                if (!file) return;
                                const supabase = createClient();
                                const { data: { user } } = await supabase.auth.getUser();
                                if (!user) return;
                                
                                alert('Uploading...');
                                const ext = file.name.split('.').pop();
                                const path = `${user.id}/${e.id}-${Date.now()}.${ext}`;
                                
                                const { error: upErr } = await supabase.storage.from('winner-proofs').upload(path, file);
                                if (upErr) { alert('Upload failed: ' + upErr.message); return; }
                                
                                const { data: urlData } = supabase.storage.from('winner-proofs').getPublicUrl(path);
                                
                                await supabase.from('winner_verifications').update({ proof_url: urlData.publicUrl }).eq('id', v.id);
                                alert('Proof submitted successfully! Admin will review shortly.');
                                window.location.reload();
                              }} />
                            </label>
                          );
                        })()}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
