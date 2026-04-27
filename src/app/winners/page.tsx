'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

export default function WinnersPage() {
  const [winners, setWinners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data } = await supabase
        .from('winner_verifications')
        .select('*, draw_entry:draw_entries(*, draw:draws(*)), profile:profiles(full_name)')
        .eq('status', 'approved')
        .eq('payout_status', 'paid')
        .order('paid_at', { ascending: false })
        .limit(50);
      setWinners(data || []);
      setLoading(false);
    }
    load();
  }, []);

  const tierLabel = (t: number | null) => {
    if (t === 5) return { label: 'Jackpot Winner', badge: 'badge-gold', icon: '🏆' };
    if (t === 4) return { label: '4-Match Winner', badge: 'badge-green', icon: '🥇' };
    return { label: '3-Match Winner', badge: 'badge-blue', icon: '🥈' };
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--navy)' }}>
      <nav style={{ padding: '1rem 0', borderBottom: '1px solid var(--border)', background: 'rgba(10,14,26,0.9)', backdropFilter: 'blur(20px)', position: 'sticky', top: 0, zIndex: 100 }}>
        <div className="container flex items-center justify-between">
          <Link href="/" style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '1.2rem', color: 'var(--white)' }}>
            Golf<span style={{ color: 'var(--green)' }}>Draw</span>
          </Link>
          <div className="flex gap-2">
            <Link href="/login" className="btn btn-ghost btn-sm">Sign In</Link>
            <Link href="/signup" className="btn btn-primary btn-sm">Subscribe</Link>
          </div>
        </div>
      </nav>

      <section className="section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <div className="badge badge-gold" style={{ marginBottom: '1rem' }}>🏆 Hall of Winners</div>
            <h1 style={{ marginBottom: '1rem' }}>Real People. Real Prizes.</h1>
            <p style={{ maxWidth: 480, margin: '0 auto' }}>Every winner verified, every payout confirmed. Here's proof that GolfDraw delivers.</p>
          </div>

          {loading ? (
            <div className="grid-3">
              {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 140, borderRadius: 'var(--radius-lg)' }} />)}
            </div>
          ) : winners.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem 0' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎯</div>
              <p>Winners will appear here after each monthly draw.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
              {winners.map(w => {
                const entry = w.draw_entry;
                const tier  = tierLabel(entry?.prize_tier);
                return (
                  <div key={w.id} className="card" style={{ border: `1px solid ${entry?.prize_tier === 5 ? 'rgba(255,184,0,0.3)' : 'var(--border)'}` }}>
                    <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>{tier.icon}</div>
                    <div className={`badge ${tier.badge}`} style={{ marginBottom: '0.75rem', fontSize: '0.7rem' }}>{tier.label}</div>
                    <h4 style={{ color: 'var(--white)', marginBottom: '0.3rem' }}>
                      {w.profile?.full_name ? `${w.profile.full_name.split(' ')[0]} ${w.profile.full_name.split(' ').slice(-1)[0][0]}.` : 'Anonymous'}
                    </h4>
                    <div style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '1.5rem', color: 'var(--gold)', marginBottom: '0.4rem' }}>
                      ₹{(entry?.prize_amount || 0).toFixed(2)}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                      {entry?.draw ? new Date(entry.draw.draw_month).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : '—'} Draw
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div style={{ textAlign: 'center', marginTop: '3rem' }}>
            <Link href="/signup" className="btn btn-primary btn-lg">Join the Next Draw →</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
