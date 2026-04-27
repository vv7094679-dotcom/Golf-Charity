'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function AdminOverviewPage() {
  const [stats, setStats] = useState({
    totalUsers: 0, activeSubscribers: 0, monthlyRevenue: 0,
    prizePool: 0, charityTotal: 0, pendingVerifications: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const [usersRes, activeRes, donRes, verRes] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact' }),
        supabase.from('profiles').select('id, subscription_plan', { count: 'exact' }).eq('subscription_status', 'active'),
        supabase.from('donations').select('amount'),
        supabase.from('winner_verifications').select('id', { count: 'exact' }).eq('status', 'pending'),
      ]);

      const active = activeRes.data || [];
      const monthly = active.filter(u => u.subscription_plan === 'monthly').length;
      const yearly  = active.filter(u => u.subscription_plan === 'yearly').length;
      const revenue = monthly * 9.99 + yearly * (99.99 / 12);

      setStats({
        totalUsers: usersRes.count || 0,
        activeSubscribers: activeRes.count || 0,
        monthlyRevenue: revenue,
        prizePool: revenue * 0.30,
        charityTotal: (donRes.data || []).reduce((s, d) => s + (d.amount || 0), 0),
        pendingVerifications: verRes.count || 0,
      });
      setLoading(false);
    }
    load();
  }, []);

  const kpis = [
    { label: 'Total Users',           value: stats.totalUsers,                color: 'var(--blue)',   icon: '👥', fmt: (v: number) => v.toLocaleString() },
    { label: 'Active Subscribers',    value: stats.activeSubscribers,          color: 'var(--green)',  icon: '✦',  fmt: (v: number) => v.toLocaleString() },
    { label: 'Monthly Revenue',       value: stats.monthlyRevenue,             color: 'var(--gold)',   icon: '💰', fmt: (v: number) => `₹${v.toFixed(0)}` },
    { label: 'Current Prize Pool',    value: stats.prizePool,                  color: 'var(--gold)',   icon: '🏆', fmt: (v: number) => `₹${v.toFixed(0)}` },
    { label: 'Total to Charity',      value: stats.charityTotal,               color: 'var(--purple)', icon: '💚', fmt: (v: number) => `₹${v.toFixed(0)}` },
    { label: 'Pending Verifications', value: stats.pendingVerifications,       color: 'var(--red)',    icon: '⚠', fmt: (v: number) => v.toLocaleString() },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h2 style={{ color: 'var(--white)', marginBottom: '0.3rem' }}>Admin Overview</h2>
        <p style={{ fontSize: '0.9rem' }}>Platform health at a glance.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
        {kpis.map(k => (
          <div key={k.label} className="stat-card" style={{ border: `1px solid ${k.color}22` }}>
            {loading ? (
              <div className="skeleton" style={{ height: 60 }} />
            ) : (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="stat-label">{k.label}</span>
                  <span>{k.icon}</span>
                </div>
                <div style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '1.6rem', color: k.color, marginTop: '0.25rem' }}>
                  {k.fmt(k.value)}
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      {/* Quick links */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
        {[
          { href: '/admin/draws',    label: 'Run Monthly Draw',       desc: 'Configure, simulate, and publish', icon: '🎯', color: 'var(--gold)'   },
          { href: '/admin/winners',  label: 'Verify Winners',          desc: `${stats.pendingVerifications} pending`, icon: '🏆', color: 'var(--green)'  },
          { href: '/admin/users',    label: 'Manage Users',            desc: 'View, edit, and manage accounts', icon: '👥', color: 'var(--blue)'   },
          { href: '/admin/charities',label: 'Manage Charities',        desc: 'Add, edit, and feature charities', icon: '💚', color: 'var(--purple)' },
        ].map(a => (
          <a key={a.href} href={a.href} style={{
            display: 'flex', alignItems: 'center', gap: '1rem',
            padding: '1.25rem', borderRadius: 'var(--radius-lg)',
            background: 'var(--glass-2)', border: `1px solid ${a.color}22`,
            color: 'var(--white)', transition: 'all var(--transition)', cursor: 'pointer',
          }}>
            <div style={{
              width: 44, height: 44, borderRadius: 'var(--radius)', flexShrink: 0,
              background: `${a.color}18`, border: `1px solid ${a.color}33`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem',
            }}>{a.icon}</div>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.2rem' }}>{a.label}</div>
              <div style={{ fontSize: '0.78rem', color: a.href === '/admin/winners' && stats.pendingVerifications > 0 ? 'var(--red)' : 'var(--muted)' }}>{a.desc}</div>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
