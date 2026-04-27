'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import type { Profile, Score, Draw, Charity } from '@/types';

export default function DashboardPage() {
  const [profile,  setProfile]  = useState<Profile | null>(null);
  const [scores,   setScores]   = useState<Score[]>([]);
  const [nextDraw, setNextDraw] = useState<Draw | null>(null);
  const [charity,  setCharity]  = useState<Charity | null>(null);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [profRes, scoreRes, drawRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('scores').select('*').eq('user_id', user.id).order('played_date', { ascending: false }).limit(5),
        supabase.from('draws').select('*').eq('status', 'published').order('draw_month', { ascending: false }).limit(1),
      ]);

      setProfile(profRes.data);
      setScores(scoreRes.data || []);
      setNextDraw(drawRes.data?.[0] || null);

      if (profRes.data?.charity_id) {
        const { data: ch } = await supabase.from('charities').select('*').eq('id', profRes.data.charity_id).single();
        setCharity(ch);
      }
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="skeleton" style={{ height: 48, width: 280, borderRadius: 'var(--radius)' }} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '1rem' }}>
        {[1,2,3,4].map(i => <div key={i} className="skeleton" style={{ height: 120, borderRadius: 'var(--radius-lg)' }} />)}
      </div>
    </div>
  );

  const statusColor = profile?.subscription_status === 'active' ? 'var(--green)' : 'var(--red)';
  const avgScore = scores.length ? Math.round(scores.reduce((a, s) => a + s.score, 0) / scores.length) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header */}
      <div>
        <h2 style={{ color: 'var(--white)', marginBottom: '0.3rem' }}>
          Welcome back, {profile?.full_name?.split(' ')[0] || 'Golfer'} 👋
        </h2>
        <p style={{ fontSize: '0.9rem' }}>Here's your GolfDraw overview</p>
      </div>

      {/* KPI cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
        {[
          {
            label: 'Subscription',
            value: profile?.subscription_status || 'inactive',
            sub: profile?.subscription_plan ? `${profile.subscription_plan} plan` : '',
            color: statusColor,
            icon: '✦',
          },
          {
            label: 'Scores Entered',
            value: `${scores.length}/5`,
            sub: `Avg: ${avgScore} pts`,
            color: 'var(--blue)',
            icon: '⛳',
          },
          {
            label: 'Your Charity',
            value: charity?.name?.split(' ').slice(0, 2).join(' ') || 'None selected',
            sub: `${profile?.charity_percentage || 10}% contribution`,
            color: 'var(--purple)',
            icon: '💚',
          },
          {
            label: 'Next Draw',
            value: nextDraw ? new Date(nextDraw.draw_month).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : 'TBC',
            sub: nextDraw ? `Jackpot: ₹${nextDraw.jackpot_amount?.toFixed(0)}` : '',
            color: 'var(--gold)',
            icon: '🎯',
          },
        ].map(card => (
          <div key={card.label} className="stat-card" style={{ border: `1px solid ${card.color}22` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <span className="stat-label">{card.label}</span>
              <span style={{ fontSize: '1.2rem' }}>{card.icon}</span>
            </div>
            <div style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '1.35rem', color: card.color, marginTop: '0.4rem', textTransform: 'capitalize' }}>
              {card.value}
            </div>
            {card.sub && <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{card.sub}</div>}
          </div>
        ))}
      </div>

      {/* Score Summary + Quick Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* Scores */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h4 style={{ color: 'var(--white)' }}>Recent Scores</h4>
            <Link href="/dashboard/scores" className="btn btn-ghost btn-sm">Manage →</Link>
          </div>
          {scores.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 0' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>⛳</div>
              <p style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>No scores yet — add your first round!</p>
              <Link href="/dashboard/scores" className="btn btn-primary btn-sm">Add Score</Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {scores.map((s, i) => (
                <div key={s.id} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '0.6rem 0.75rem', borderRadius: 'var(--radius)',
                  background: i === 0 ? 'rgba(0,255,136,0.06)' : 'var(--glass-2)',
                  border: `1px solid ${i === 0 ? 'rgba(0,255,136,0.15)' : 'var(--border)'}`,
                }}>
                  <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                    {new Date(s.played_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                  </span>
                  <span style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: '1.1rem', color: i === 0 ? 'var(--green)' : 'var(--white)' }}>
                    {s.score} pts
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h4 style={{ color: 'var(--white)', marginBottom: '1.25rem' }}>Quick Actions</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[
              { label: 'Enter New Score',     href: '/dashboard/scores',   icon: '⛳', color: 'var(--green)'  },
              { label: 'View Draw Results',   href: '/dashboard/draws',    icon: '🎯', color: 'var(--gold)'   },
              { label: 'Change Charity',      href: '/dashboard/charity',  icon: '💚', color: 'var(--purple)' },
              { label: 'Manage Billing',      href: '/dashboard/settings', icon: '💳', color: 'var(--blue)'   },
            ].map(a => (
              <Link key={a.href} href={a.href} style={{
                display: 'flex', alignItems: 'center', gap: '1rem',
                padding: '0.85rem 1rem', borderRadius: 'var(--radius)',
                background: 'var(--glass-2)', border: '1px solid var(--border)',
                color: 'var(--white)', transition: 'all var(--transition)',
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = a.color; (e.currentTarget as HTMLElement).style.background = `${a.color}11`; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLElement).style.background = 'var(--glass-2)'; }}
              >
                <span style={{ fontSize: '1.1rem', color: a.color, width: 24, textAlign: 'center' }}>{a.icon}</span>
                <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{a.label}</span>
                <span style={{ marginLeft: 'auto', color: 'var(--muted)', fontSize: '0.8rem' }}>→</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Subscription alert if inactive */}
      {profile?.subscription_status !== 'active' && (
        <div style={{
          padding: '1.25rem 1.5rem', borderRadius: 'var(--radius-lg)',
          background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem',
        }}>
          <div>
            <div style={{ fontWeight: 600, color: 'var(--red)', marginBottom: '0.25rem' }}>Subscription Inactive</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>Subscribe to enter draws and start tracking scores.</div>
          </div>
          <Link href="/signup" className="btn btn-primary btn-sm">Subscribe Now</Link>
        </div>
      )}
    </div>
  );
}
