'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

const navItems = [
  { href: '/dashboard',          label: 'Overview',       icon: '◈' },
  { href: '/dashboard/scores',   label: 'My Scores',      icon: '⛳' },
  { href: '/dashboard/draws',    label: 'Draw History',   icon: '🎯' },
  { href: '/dashboard/charity',  label: 'My Charity',     icon: '💚' },
  { href: '/dashboard/settings', label: 'Settings',       icon: '⚙' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router   = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--navy)' }}>
      {/* ── SIDEBAR ── */}
      <aside style={{
        width: 240, flexShrink: 0, background: 'var(--navy-2)',
        borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column',
        padding: '1.5rem 0', position: 'sticky', top: 0, height: '100vh', overflowY: 'auto',
      }}>
        {/* Logo */}
        <Link href="/" style={{ padding: '0 1.5rem', marginBottom: '2rem', display: 'block', fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '1.2rem', color: 'var(--white)' }}>
          Golf<span style={{ color: 'var(--green)' }}>Draw</span>
        </Link>

        {/* Nav */}
        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.25rem', padding: '0 0.75rem' }}>
          {navItems.map(item => {
            const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} style={{
                display: 'flex', alignItems: 'center', gap: '0.75rem',
                padding: '0.75rem 1rem', borderRadius: 'var(--radius)',
                background: active ? 'rgba(0,255,136,0.1)' : 'transparent',
                color: active ? 'var(--green)' : 'var(--muted)',
                border: active ? '1px solid rgba(0,255,136,0.2)' : '1px solid transparent',
                fontWeight: active ? 600 : 400, fontSize: '0.9rem',
                transition: 'all var(--transition)',
              }}>
                <span style={{ fontSize: '1rem', width: 20, textAlign: 'center' }}>{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Admin link (shown for admin users) */}
        <div style={{ padding: '0 0.75rem', marginBottom: '0.5rem' }}>
          <Link href="/admin" style={{
            display: 'flex', alignItems: 'center', gap: '0.75rem',
            padding: '0.75rem 1rem', borderRadius: 'var(--radius)',
            background: 'rgba(255,184,0,0.06)', color: 'var(--gold)',
            border: '1px solid rgba(255,184,0,0.15)',
            fontSize: '0.85rem', fontWeight: 500,
          }}>
            <span>🛡</span> Admin Panel
          </Link>
        </div>

        {/* Logout */}
        <div style={{ padding: '0 0.75rem' }}>
          <button onClick={handleLogout} style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: '0.75rem',
            padding: '0.75rem 1rem', borderRadius: 'var(--radius)',
            background: 'transparent', color: 'var(--muted)',
            border: '1px solid transparent', fontSize: '0.9rem', cursor: 'pointer',
            transition: 'all var(--transition)', fontFamily: 'var(--font-body)',
          }}>
            <span>↩</span> Sign Out
          </button>
        </div>
      </aside>

      {/* ── MAIN CONTENT ── */}
      <main style={{ flex: 1, overflowY: 'auto', padding: '2rem' }}>
        {children}
      </main>
    </div>
  );
}
