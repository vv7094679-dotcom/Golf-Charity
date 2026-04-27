'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function AdminReportsPage() {
  const [stats, setStats] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [monthly, setMonthly] = useState<any[]>([]);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const [usersRes, activeRes, donRes, drawRes, entryRes] = await Promise.all([
        supabase.from('profiles').select('id, subscription_status, subscription_plan, created_at'),
        supabase.from('profiles').select('id', { count: 'exact' }).eq('subscription_status', 'active'),
        supabase.from('donations').select('amount, created_at, charity:charities(name)'),
        supabase.from('draws').select('*').eq('status', 'published'),
        supabase.from('draw_entries').select('prize_amount, is_winner, prize_tier'),
      ]);

      const users = usersRes.data || [];
      const active = activeRes.count || 0;
      const monthly_count = users.filter(u => u.subscription_plan === 'monthly' && u.subscription_status === 'active').length;
      const yearly_count  = users.filter(u => u.subscription_plan === 'yearly'  && u.subscription_status === 'active').length;
      const revenue = monthly_count * 9.99 + yearly_count * (99.99 / 12);
      const donations = donRes.data || [];
      const draws = drawRes.data || [];
      const entries = entryRes.data || [];

      // Group donations by charity
      const byCharity: Record<string, number> = {};
      for (const d of donations) {
        const name = (d.charity as any)?.name || 'Unknown';
        byCharity[name] = (byCharity[name] || 0) + (d.amount || 0);
      }

      setStats({
        totalUsers: users.length,
        activeSubscribers: active,
        monthlySubscribers: monthly_count,
        yearlySubscribers: yearly_count,
        monthlyRevenue: revenue,
        totalDonations: donations.reduce((s, d) => s + (d.amount || 0), 0),
        totalDraws: draws.length,
        totalWinners: entries.filter(e => e.is_winner).length,
        totalPrizePaid: entries.reduce((s, e) => s + (e.prize_amount || 0), 0),
        topCharity: Object.entries(byCharity).sort(([,a],[,b]) => b - a)[0],
        jackpotWinners: entries.filter(e => e.prize_tier === 5).length,
      });

      // Monthly new users
      const grouped: Record<string, number> = {};
      for (const u of users) {
        const month = u.created_at?.slice(0, 7) || '';
        grouped[month] = (grouped[month] || 0) + 1;
      }
      setMonthly(Object.entries(grouped).sort().slice(-6).map(([m, c]) => ({
        month: new Date(m).toLocaleDateString('en-GB', { month: 'short', year: '2-digit' }), count: c,
      })));

      setLoading(false);
    }
    load();
  }, []);

  const maxCount = monthly.length ? Math.max(...monthly.map(m => m.count)) : 1;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h2 style={{ color: 'var(--white)', marginBottom: '0.3rem' }}>Reports & Analytics</h2>
        <p style={{ fontSize: '0.9rem' }}>Platform performance and financial overview.</p>
      </div>

      {/* KPI Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
        {[
          { label: 'Total Users',         val: stats.totalUsers,         fmt: (v: number) => v?.toLocaleString(),    color: 'var(--blue)'   },
          { label: 'Active Subscribers',  val: stats.activeSubscribers,  fmt: (v: number) => v?.toLocaleString(),    color: 'var(--green)'  },
          { label: 'Monthly Revenue',     val: stats.monthlyRevenue,     fmt: (v: number) => `₹${v?.toFixed(0)}`,   color: 'var(--gold)'   },
          { label: 'Total to Charity',    val: stats.totalDonations,     fmt: (v: number) => `₹${v?.toFixed(0)}`,   color: 'var(--purple)' },
          { label: 'Total Prize Paid',    val: stats.totalPrizePaid,     fmt: (v: number) => `₹${v?.toFixed(0)}`,   color: 'var(--gold)'   },
          { label: 'Total Winners',       val: stats.totalWinners,       fmt: (v: number) => v?.toLocaleString(),    color: 'var(--green)'  },
          { label: 'Draws Published',     val: stats.totalDraws,         fmt: (v: number) => v?.toLocaleString(),    color: 'var(--blue)'   },
          { label: 'Jackpot Winners',     val: stats.jackpotWinners,     fmt: (v: number) => v?.toLocaleString(),    color: 'var(--gold)'   },
        ].map(k => (
          <div key={k.label} className="stat-card" style={{ border: `1px solid ${k.color}22` }}>
            {loading ? <div className="skeleton" style={{ height: 48 }} /> : (
              <>
                <span className="stat-label">{k.label}</span>
                <span style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '1.5rem', color: k.color }}>{k.fmt(k.val) ?? '—'}</span>
              </>
            )}
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* New Users Chart */}
        <div className="card">
          <h4 style={{ color: 'var(--white)', marginBottom: '1.5rem' }}>New Users (Last 6 Months)</h4>
          {loading ? <div className="skeleton" style={{ height: 160 }} /> : (
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.5rem', height: 160 }}>
              {monthly.map(m => (
                <div key={m.month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--green)', fontWeight: 700 }}>{m.count}</div>
                  <div style={{
                    width: '100%', borderRadius: '4px 4px 0 0',
                    height: `${(m.count / maxCount) * 120}px`,
                    background: 'linear-gradient(180deg, var(--green), var(--green-dim))',
                    minHeight: 4,
                  }} />
                  <div style={{ fontSize: '0.65rem', color: 'var(--muted)' }}>{m.month}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Subscription split */}
        <div className="card">
          <h4 style={{ color: 'var(--white)', marginBottom: '1.5rem' }}>Subscription Split</h4>
          {loading ? <div className="skeleton" style={{ height: 160 }} /> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[
                { label: 'Monthly Subscribers', val: stats.monthlySubscribers, total: stats.activeSubscribers, color: 'var(--green)' },
                { label: 'Yearly Subscribers',  val: stats.yearlySubscribers,  total: stats.activeSubscribers, color: 'var(--gold)'  },
              ].map(s => {
                const pct = s.total ? Math.round((s.val / s.total) * 100) : 0;
                return (
                  <div key={s.label}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--off-white)' }}>{s.label}</span>
                      <span style={{ fontFamily: 'var(--font-head)', fontWeight: 700, color: s.color, fontSize: '0.9rem' }}>{s.val || 0} ({pct}%)</span>
                    </div>
                    <div style={{ height: 8, background: 'var(--navy-3)', borderRadius: 99, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: s.color, borderRadius: 99, transition: 'width 0.8s ease' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Top charity */}
      {stats.topCharity && (
        <div className="card" style={{ background: 'rgba(124,58,237,0.06)', border: '1px solid rgba(124,58,237,0.2)' }}>
          <h4 style={{ color: 'var(--white)', marginBottom: '0.5rem' }}>🏆 Top Charity by Contributions</h4>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--off-white)', fontSize: '1rem' }}>{stats.topCharity[0]}</span>
            <span style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '1.4rem', color: '#a78bfa' }}>₹{Number(stats.topCharity[1]).toFixed(2)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
