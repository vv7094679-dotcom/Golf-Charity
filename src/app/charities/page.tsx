'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import type { Charity } from '@/types';

export default function CharitiesPage() {
  const [charities, setCharities] = useState<Charity[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [search,    setSearch]    = useState('');

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data } = await supabase.from('charities').select('*').eq('is_active', true).order('is_featured', { ascending: false }).order('name');
      setCharities(data || []);
      setLoading(false);
    }
    load();
  }, []);

  const filtered = charities.filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase()));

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
            <div className="badge badge-purple" style={{ marginBottom: '1rem' }}>Charity Directory</div>
            <h1 style={{ marginBottom: '1rem' }}>Make Your Game Count</h1>
            <p style={{ maxWidth: 520, margin: '0 auto 2rem' }}>Choose from our verified charity partners. A minimum 10% of your subscription goes directly to your chosen cause.</p>
            <input className="form-input" placeholder="Search charities…" value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 360, margin: '0 auto', display: 'block' }} />
          </div>

          {/* Featured */}
          {!search && charities.filter(c => c.is_featured).length > 0 && (
            <div style={{ marginBottom: '3rem' }}>
              <div className="badge badge-gold" style={{ marginBottom: '1rem' }}>⭐ Spotlight Charity</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.25rem' }}>
                {charities.filter(c => c.is_featured).map(c => (
                  <div key={c.id} className="card card-gold" style={{ border: '1px solid rgba(255,184,0,0.3)' }}>
                    <div className="badge badge-gold" style={{ marginBottom: '1rem', fontSize: '0.65rem' }}>FEATURED</div>
                    <h3 style={{ color: 'var(--white)', marginBottom: '0.5rem' }}>{c.name}</h3>
                    <p style={{ fontSize: '0.88rem', marginBottom: '1rem', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{c.description}</p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ fontFamily: 'var(--font-head)', fontWeight: 800, color: 'var(--gold)', fontSize: '1.1rem' }}>₹{(c.total_contributions || 0).toLocaleString()} raised</div>
                      {c.website_url && <a href={c.website_url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">Visit →</a>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* All charities */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
            {loading ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 160, borderRadius: 'var(--radius-lg)' }} />) :
              filtered.map(c => (
                <div key={c.id} className="card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                    <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'rgba(0,255,136,0.1)', border: '1px solid rgba(0,255,136,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', flexShrink: 0 }}>💚</div>
                    <h4 style={{ color: 'var(--white)' }}>{c.name}</h4>
                  </div>
                  <p style={{ fontSize: '0.85rem', marginBottom: '1rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{c.description}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--green)' }}>₹{(c.total_contributions || 0).toLocaleString()} raised</span>
                    <Link href={`/signup?charity=${c.id}`} className="btn btn-ghost btn-sm">Support →</Link>
                  </div>
                </div>
              ))
            }
          </div>

          {!loading && filtered.length === 0 && (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
              <p>No charities found for "{search}".</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
