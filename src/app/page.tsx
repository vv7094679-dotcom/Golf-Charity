'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function HomePage() {
  const [poolAmount, setPoolAmount] = useState(12480);

  // Simulate live pool ticker
  useEffect(() => {
    const interval = setInterval(() => {
      setPoolAmount(prev => prev + Math.floor(Math.random() * 3));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const charities = [
    { name: 'Macmillan Cancer Support', raised: '₹48,200', icon: '🎗️', color: '#00FF88' },
    { name: 'Age UK', raised: '₹31,540', icon: '💛', color: '#FFB800' },
    { name: 'Mind Mental Health', raised: '₹27,890', icon: '💜', color: '#7C3AED' },
  ];

  const steps = [
    { num: '01', title: 'Subscribe', desc: 'Choose monthly or yearly. A portion goes straight to your chosen charity.', icon: '✦' },
    { num: '02', title: 'Enter Scores', desc: 'Log your last 5 Stableford scores. Your top 5 become your draw numbers.', icon: '⛳' },
    { num: '03', title: 'Monthly Draw', desc: 'Every month, 5 numbers are drawn. Match 3, 4 or all 5 to win.', icon: '🎯' },
    { num: '04', title: 'Win & Give', desc: 'Winners split the prize pool. Your charity gets their share regardless.', icon: '🏆' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--navy)' }}>
      {/* ── NAV ── */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: 'rgba(10,14,26,0.85)', backdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--border)', padding: '1rem 0',
      }}>
        <div className="container flex items-center justify-between">
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--green), var(--green-dim))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1rem', color: 'var(--navy)', fontWeight: 800,
            }}>G</div>
            <span style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '1.2rem', color: 'var(--white)' }}>
              Golf<span style={{ color: 'var(--green)' }}>Draw</span>
            </span>
          </Link>
          <div className="flex items-center gap-2" style={{ flexWrap: 'wrap' }}>
            <Link href="/charities" className="btn btn-ghost btn-sm">Charities</Link>
            <Link href="/how-it-works" className="btn btn-ghost btn-sm">How It Works</Link>
            <Link href="/winners" className="btn btn-ghost btn-sm">Winners</Link>
            <Link href="/login" className="btn btn-ghost btn-sm">Sign In</Link>
            <Link href="/signup" className="btn btn-primary btn-sm">Subscribe</Link>
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section style={{ padding: '6rem 0 4rem', position: 'relative', overflow: 'hidden' }}>
        {/* Background glows */}
        <div style={{
          position: 'absolute', top: '-20%', left: '-10%',
          width: '60vw', height: '60vw', maxWidth: 700,
          borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,255,136,0.06) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', top: '10%', right: '-15%',
          width: '50vw', height: '50vw', maxWidth: 600,
          borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,184,0,0.05) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <div className="container" style={{ textAlign: 'center', position: 'relative' }}>
          <div className="badge badge-green animate-fade-up" style={{ marginBottom: '1.5rem', animationDelay: '0.1s' }}>
            ● Live Prize Pool
          </div>
          <h1 className="animate-fade-up" style={{ animationDelay: '0.2s', marginBottom: '1.5rem' }}>
            Play Golf.<br />
            <span style={{ color: 'var(--green)' }}>Give More.</span>{' '}
            <span style={{ color: 'var(--gold)' }}>Win Big.</span>
          </h1>
          <p style={{
            maxWidth: 600, margin: '0 auto 2.5rem', fontSize: '1.15rem',
            color: 'var(--muted)', lineHeight: 1.8,
          }} className="animate-fade-up" data-delay="0.3">
            The subscription platform where your golf scores become draw numbers — and every
            entry supports a charity you believe in.
          </p>
          <div className="flex justify-center gap-2 animate-fade-up" style={{ animationDelay: '0.4s', flexWrap: 'wrap' }}>
            <Link href="/signup" className="btn btn-primary btn-lg">
              Start Playing →
            </Link>
            <Link href="/how-it-works" className="btn btn-ghost btn-lg">
              How It Works
            </Link>
          </div>

          {/* Live Pool Ticker */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '1rem',
            marginTop: '3rem', padding: '1rem 2rem',
            background: 'rgba(255,184,0,0.06)', border: '1px solid rgba(255,184,0,0.2)',
            borderRadius: 'var(--radius-xl)', backdropFilter: 'blur(12px)',
          }} className="animate-fade-up animate-pulse-gold">
            <span style={{ fontSize: '1.8rem' }}>🏆</span>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                Current Jackpot
              </div>
              <div style={{
                fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '2rem', color: 'var(--gold)',
              }}>
                ₹{poolAmount.toLocaleString()}
              </div>
            </div>
            <div style={{ width: 1, height: 48, background: 'var(--border-2)' }} />
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                Draw Date
              </div>
              <div style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: '1rem', color: 'var(--white)' }}>
                1st June 2025
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── IMPACT STRIP ── */}
      <section style={{ padding: '2rem 0', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: '2rem', textAlign: 'center' }}>
            {[
              { val: '₹107K+', label: 'Raised for Charity' },
              { val: '3,240', label: 'Active Members' },
              { val: '18', label: 'Months Running' },
              { val: '₹48K', label: 'Total Prize Paid' },
            ].map((s) => (
              <div key={s.label}>
                <div style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '1.8rem', color: 'var(--green)' }}>{s.val}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: '0.25rem' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <div className="badge badge-green" style={{ marginBottom: '1rem' }}>Simple by Design</div>
            <h2>How GolfDraw Works</h2>
          </div>
          <div className="grid-4">
            {steps.map((s, i) => (
              <div key={s.num} className="card" style={{
                animationDelay: `${i * 0.1}s`,
                borderTop: '2px solid var(--green)',
              }}>
                <div style={{ fontFamily: 'var(--font-head)', fontWeight: 900, fontSize: '3rem', color: 'rgba(0,255,136,0.15)', lineHeight: 1 }}>{s.num}</div>
                <div style={{ fontSize: '1.8rem', margin: '0.5rem 0' }}>{s.icon}</div>
                <h4 style={{ color: 'var(--white)', marginBottom: '0.5rem' }}>{s.title}</h4>
                <p style={{ fontSize: '0.9rem' }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRIZE POOL ── */}
      <section className="section" style={{ background: 'var(--navy-2)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <div className="badge badge-gold" style={{ marginBottom: '1rem' }}>Prize Structure</div>
            <h2>Win at Three Levels</h2>
            <p style={{ maxWidth: 500, margin: '1rem auto 0' }}>Every month, the prize pool is split across three match tiers. The jackpot rolls over if unclaimed.</p>
          </div>
          <div className="grid-3">
            {[
              { tier: '5-Number Match', share: '40%', label: 'JACKPOT', color: 'var(--gold)', badge: 'badge-gold', roll: true },
              { tier: '4-Number Match', share: '35%', label: 'MAJOR',   color: 'var(--green)', badge: 'badge-green', roll: false },
              { tier: '3-Number Match', share: '25%', label: 'MINOR',   color: 'var(--blue)',  badge: 'badge-blue',  roll: false },
            ].map(p => (
              <div key={p.tier} className="card" style={{ textAlign: 'center', borderColor: p.color.replace('var(--', 'rgba(').replace(')', ',0.3)') }}>
                <div className={`badge ${p.badge}`} style={{ margin: '0 auto 1rem' }}>{p.label}</div>
                <div style={{ fontFamily: 'var(--font-head)', fontWeight: 900, fontSize: '3.5rem', color: p.color, lineHeight: 1 }}>{p.share}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: '0.5rem' }}>of Prize Pool</div>
                <h4 style={{ color: 'var(--white)', marginTop: '1rem', marginBottom: '0.5rem' }}>{p.tier}</h4>
                {p.roll && <div className="badge badge-gold" style={{ fontSize: '0.7rem' }}>Rolls Over if Unclaimed</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CHARITY SPOTLIGHT ── */}
      <section className="section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <div className="badge badge-purple" style={{ marginBottom: '1rem' }}>Impact First</div>
            <h2>Your Play Powers Real Change</h2>
            <p style={{ maxWidth: 520, margin: '1rem auto 0' }}>
              Minimum 10% of every subscription goes directly to your chosen charity — no exceptions.
            </p>
          </div>
          <div className="grid-3">
            {charities.map(c => (
              <div key={c.name} className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{
                  width: 56, height: 56, borderRadius: '50%', flexShrink: 0,
                  background: `${c.color}22`, border: `1px solid ${c.color}44`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem',
                }}>
                  {c.icon}
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--white)', fontSize: '0.95rem' }}>{c.name}</div>
                  <div style={{ fontSize: '0.8rem', color: c.color, marginTop: '0.2rem' }}>{c.raised} raised</div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <Link href="/charities" className="btn btn-ghost">View All Charities →</Link>
          </div>
        </div>
      </section>

      {/* ── PRICING ── */}
      <section className="section" style={{ background: 'var(--navy-2)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <div className="badge badge-green" style={{ marginBottom: '1rem' }}>Simple Pricing</div>
            <h2>One Platform, Two Plans</h2>
          </div>
          <div className="grid-2" style={{ maxWidth: 720, margin: '0 auto' }}>
            {[
              {
                name: 'Monthly', price: '₹9.99', period: '/month',
                features: ['All draw entries', 'Score tracking', 'Charity contribution (10%+)', 'Winner verification'],
                cta: 'Start Monthly', plan: 'monthly', primary: false,
              },
              {
                name: 'Yearly', price: '₹99', period: '/year',
                badge: 'Save ₹21',
                features: ['Everything in Monthly', '2 months free', 'Priority draw entry', 'Annual impact report'],
                cta: 'Start Yearly', plan: 'yearly', primary: true,
              },
            ].map(p => (
              <div key={p.name} className={`card ${p.primary ? 'card-glow' : ''}`} style={{
                textAlign: 'center', padding: '2.5rem',
                border: p.primary ? '1px solid rgba(0,255,136,0.3)' : undefined,
              }}>
                {p.badge && <div className="badge badge-gold" style={{ margin: '0 auto 1rem' }}>{p.badge}</div>}
                <h3 style={{ color: 'var(--white)', marginBottom: '0.5rem' }}>{p.name}</h3>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: '0.3rem', margin: '1rem 0' }}>
                  <span style={{ fontFamily: 'var(--font-head)', fontWeight: 900, fontSize: '2.8rem', color: p.primary ? 'var(--green)' : 'var(--white)' }}>{p.price}</span>
                  <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>{p.period}</span>
                </div>
                <ul style={{ listStyle: 'none', marginBottom: '2rem', textAlign: 'left' }}>
                  {p.features.map(f => (
                    <li key={f} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.9rem', color: 'var(--off-white)', display: 'flex', gap: '0.5rem' }}>
                      <span style={{ color: 'var(--green)' }}>✓</span> {f}
                    </li>
                  ))}
                </ul>
                <Link href={`/signup?plan=${p.plan}`} className={`btn ${p.primary ? 'btn-primary' : 'btn-ghost'} btn-full`}>
                  {p.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="section">
        <div className="container" style={{ textAlign: 'center' }}>
          <div style={{
            maxWidth: 700, margin: '0 auto', padding: '4rem 3rem',
            background: 'linear-gradient(135deg, rgba(0,255,136,0.06), rgba(255,184,0,0.04))',
            border: '1px solid rgba(0,255,136,0.15)', borderRadius: 'var(--radius-xl)',
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⛳</div>
            <h2 style={{ marginBottom: '1rem' }}>Ready to Make Your Round Count?</h2>
            <p style={{ marginBottom: '2rem', maxWidth: 450, margin: '0 auto 2rem' }}>
              Join 3,240 golfers using their scores to win prizes and fund the causes that matter.
            </p>
            <Link href="/signup" className="btn btn-primary btn-lg">
              Subscribe & Play Today →
            </Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '3rem 0', background: 'var(--navy-2)' }}>
        <div className="container">
          <div className="grid-4" style={{ marginBottom: '2rem' }}>
            <div>
              <div style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '1.1rem', color: 'var(--white)', marginBottom: '0.75rem' }}>
                Golf<span style={{ color: 'var(--green)' }}>Draw</span>
              </div>
              <p style={{ fontSize: '0.85rem' }}>Play. Give. Win. A platform built around what golf should be — community and impact.</p>
            </div>
            <div>
              <div style={{ fontWeight: 600, color: 'var(--white)', marginBottom: '0.75rem', fontSize: '0.85rem' }}>Platform</div>
              {['How It Works', 'Charities', 'Winners', 'Prize Pool'].map(l => (
                <div key={l} style={{ marginBottom: '0.4rem' }}>
                  <Link href="#" style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{l}</Link>
                </div>
              ))}
            </div>
            <div>
              <div style={{ fontWeight: 600, color: 'var(--white)', marginBottom: '0.75rem', fontSize: '0.85rem' }}>Account</div>
              {['Sign Up', 'Log In', 'Dashboard', 'Settings'].map(l => (
                <div key={l} style={{ marginBottom: '0.4rem' }}>
                  <Link href="#" style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{l}</Link>
                </div>
              ))}
            </div>
            <div>
              <div style={{ fontWeight: 600, color: 'var(--white)', marginBottom: '0.75rem', fontSize: '0.85rem' }}>Legal</div>
              {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map(l => (
                <div key={l} style={{ marginBottom: '0.4rem' }}>
                  <Link href="#" style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{l}</Link>
                </div>
              ))}
            </div>
          </div>
          <div className="divider" />
          <div className="flex justify-between items-center" style={{ flexWrap: 'wrap', gap: '1rem' }}>
            <p style={{ fontSize: '0.8rem', margin: 0 }}>© 2025 GolfDraw. All rights reserved.</p>
            <p style={{ fontSize: '0.8rem', margin: 0, color: 'var(--muted)' }}>
              Responsible gambling — 18+ only. Prizes subject to verification.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
