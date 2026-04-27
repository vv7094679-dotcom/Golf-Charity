import Link from 'next/link';

export default function HowItWorksPage() {
  const steps = [
    {
      num: '01', title: 'Subscribe to GolfDraw', icon: '✦',
      content: [
        'Choose Monthly (₹9.99) or Yearly (₹99 — 2 months free)',
        'Secure payment via Stripe — cancel anytime',
        'Choose your preferred charity at signup',
        'Set your charity contribution percentage (10% minimum)',
      ],
    },
    {
      num: '02', title: 'Enter Your Scores', icon: '⛳',
      content: [
        'Log your Stableford scores after every round (1–45 points)',
        'The platform keeps your 5 most recent scores',
        'A new score replaces the oldest automatically',
        'Your 5 scores become your draw numbers for that month',
      ],
    },
    {
      num: '03', title: 'Monthly Draw', icon: '🎯',
      content: [
        '5 numbers are drawn once per month',
        'Random or score-frequency weighted algorithm',
        'Match 3, 4 or all 5 of your numbers to win',
        'Jackpot rolls over if no 5-match winner is found',
      ],
    },
    {
      num: '04', title: 'Prize Pool Distribution', icon: '💰',
      content: [
        '40% of pool → 5-Number Match (Jackpot, rolls over if unclaimed)',
        '35% of pool → 4-Number Match',
        '25% of pool → 3-Number Match',
        'Multiple winners at the same tier split the prize equally',
      ],
    },
    {
      num: '05', title: 'Winner Verification', icon: '✅',
      content: [
        'Winners receive an email notification',
        'Submit a screenshot of your scores as proof',
        'Admin team reviews and approves submissions',
        'Prize paid out once verification is confirmed',
      ],
    },
    {
      num: '06', title: 'Charity Impact', icon: '💚',
      content: [
        'Minimum 10% of every subscription goes to charity',
        'You choose which charity benefits from your subscription',
        'Increase your percentage to give more',
        'Impact tracked in real-time on your dashboard',
      ],
    },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--navy)' }}>
      <nav style={{ padding: '1rem 0', borderBottom: '1px solid var(--border)', background: 'rgba(10,14,26,0.9)', backdropFilter: 'blur(20px)', position: 'sticky', top: 0, zIndex: 100 }}>
        <div className="container flex items-center justify-between">
          <Link href="/" style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '1.2rem', color: 'var(--white)' }}>
            Golf<span style={{ color: 'var(--green)' }}>Draw</span>
          </Link>
          <div className="flex gap-2">
            <Link href="/charities" className="btn btn-ghost btn-sm">Charities</Link>
            <Link href="/login" className="btn btn-ghost btn-sm">Sign In</Link>
            <Link href="/signup" className="btn btn-primary btn-sm">Subscribe</Link>
          </div>
        </div>
      </nav>

      <section className="section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <div className="badge badge-green" style={{ marginBottom: '1rem' }}>Clear & Simple</div>
            <h1 style={{ marginBottom: '1rem' }}>How GolfDraw Works</h1>
            <p style={{ maxWidth: 520, margin: '0 auto', fontSize: '1.05rem' }}>
              From your first round to your first win — everything explained.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: 800, margin: '0 auto' }}>
            {steps.map((s, i) => (
              <div key={s.num} className="card" style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <div style={{ minWidth: 80, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ fontFamily: 'var(--font-head)', fontWeight: 900, fontSize: '2.5rem', color: 'rgba(0,255,136,0.2)', lineHeight: 1 }}>{s.num}</div>
                  <div style={{ fontSize: '1.8rem' }}>{s.icon}</div>
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ color: 'var(--white)', marginBottom: '1rem' }}>{s.title}</h3>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {s.content.map(c => (
                      <li key={c} style={{ display: 'flex', gap: '0.75rem', fontSize: '0.9rem', color: 'var(--off-white)' }}>
                        <span style={{ color: 'var(--green)', fontWeight: 700, flexShrink: 0 }}>→</span>
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '4rem' }}>
            <Link href="/signup" className="btn btn-primary btn-lg">Get Started Today →</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
