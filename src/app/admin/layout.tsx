'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

const navItems = [
  { href: '/admin',              label: 'Overview',    icon: '◈' },
  { href: '/admin/users',        label: 'Users',       icon: '👥' },
  { href: '/admin/draws',        label: 'Draws',       icon: '🎯' },
  { href: '/admin/charities',    label: 'Charities',   icon: '💚' },
  { href: '/admin/winners',      label: 'Winners',     icon: '🏆' },
  { href: '/admin/reports',      label: 'Reports',     icon: '📊' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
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
      {/* ADMIN SIDEBAR */}
      <aside style={{
        width: 240, flexShrink: 0, background: 'var(--navy-2)',
        borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column',
        padding: '1.5rem 0', position: 'sticky', top: 0, height: '100vh', overflowY: 'auto',
      }}>
        <div style={{ padding: '0 1.5rem', marginBottom: '2rem' }}>
          <Link href="/" style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '1.1rem', color: 'var(--white)' }}>
            Golf<span style={{ color: 'var(--green)' }}>Draw</span>
          </Link>
          <div className="badge badge-gold" style={{ marginTop: '0.5rem', fontSize: '0.65rem' }}>ADMIN PANEL</div>
        </div>

        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.25rem', padding: '0 0.75rem' }}>
          {navItems.map(item => {
            const active = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} style={{
                display: 'flex', alignItems: 'center', gap: '0.75rem',
                padding: '0.75rem 1rem', borderRadius: 'var(--radius)',
                background: active ? 'rgba(255,184,0,0.1)' : 'transparent',
                color: active ? 'var(--gold)' : 'var(--muted)',
                border: active ? '1px solid rgba(255,184,0,0.2)' : '1px solid transparent',
                fontWeight: active ? 600 : 400, fontSize: '0.9rem', transition: 'all var(--transition)',
              }}>
                <span style={{ width: 20, textAlign: 'center' }}>{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div style={{ padding: '0 0.75rem', marginBottom: '0.5rem' }}>
          <Link href="/dashboard" style={{
            display: 'flex', alignItems: 'center', gap: '0.75rem',
            padding: '0.75rem 1rem', borderRadius: 'var(--radius)',
            background: 'rgba(0,255,136,0.06)', color: 'var(--green)',
            border: '1px solid rgba(0,255,136,0.15)', fontSize: '0.85rem',
          }}>
            <span>◈</span> User Dashboard
          </Link>
        </div>
        <div style={{ padding: '0 0.75rem' }}>
          <button onClick={handleLogout} style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: '0.75rem',
            padding: '0.75rem 1rem', borderRadius: 'var(--radius)',
            background: 'transparent', color: 'var(--muted)',
            border: '1px solid transparent', fontSize: '0.9rem', cursor: 'pointer',
            fontFamily: 'var(--font-body)',
          }}>
            <span>↩</span> Sign Out
          </button>
        </div>
      </aside>

      <main style={{ flex: 1, overflowY: 'auto', padding: '2rem' }}>
        {children}
      </main>
    </div>
  );
}
