'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Charity } from '@/types';

export default function AdminCharitiesPage() {
  const [charities, setCharities] = useState<Charity[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [editItem,  setEditItem]  = useState<Charity | null>(null);
  const [showForm,  setShowForm]  = useState(false);
  const [form,      setForm]      = useState({ name: '', description: '', website_url: '', is_featured: false, is_active: true });
  const [saving,    setSaving]    = useState(false);

  useEffect(() => { loadCharities(); }, []);

  async function loadCharities() {
    const supabase = createClient();
    const { data } = await supabase.from('charities').select('*').order('name');
    setCharities(data || []);
    setLoading(false);
  }

  function openNew() { setForm({ name: '', description: '', website_url: '', is_featured: false, is_active: true }); setEditItem(null); setShowForm(true); }
  function openEdit(c: Charity) { setForm({ name: c.name, description: c.description, website_url: c.website_url || '', is_featured: c.is_featured, is_active: c.is_active }); setEditItem(c); setShowForm(true); }

  async function saveCharity() {
    setSaving(true);
    const supabase = createClient();
    if (editItem) {
      await supabase.from('charities').update({ ...form, updated_at: new Date().toISOString() }).eq('id', editItem.id);
    } else {
      await supabase.from('charities').insert({ ...form, total_contributions: 0, upcoming_events: [] });
    }
    setShowForm(false); setSaving(false);
    loadCharities();
  }

  async function deleteCharity(id: string) {
    if (!confirm('Delete this charity?')) return;
    const supabase = createClient();
    await supabase.from('charities').delete().eq('id', id);
    setCharities(c => c.filter(ch => ch.id !== id));
  }

  async function toggleFeatured(id: string, current: boolean) {
    const supabase = createClient();
    await supabase.from('charities').update({ is_featured: !current }).eq('id', id);
    loadCharities();
  }

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ color: 'var(--white)', marginBottom: '0.3rem' }}>Charities</h2>
          <p style={{ fontSize: '0.9rem' }}>Manage the charity directory.</p>
        </div>
        <button className="btn btn-primary" onClick={openNew}>+ Add Charity</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 160, borderRadius: 'var(--radius-lg)' }} />)
        ) : charities.map(c => (
          <div key={c.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                {c.is_featured && <span className="badge badge-gold" style={{ fontSize: '0.65rem' }}>Featured</span>}
                <span className={`badge ${c.is_active ? 'badge-green' : 'badge-red'}`} style={{ fontSize: '0.65rem' }}>
                  {c.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '0.35rem' }}>
                <button className="btn btn-ghost btn-sm" onClick={() => toggleFeatured(c.id, c.is_featured)} title="Toggle featured">⭐</button>
                <button className="btn btn-ghost btn-sm" onClick={() => openEdit(c)}>Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => deleteCharity(c.id)}>Del</button>
              </div>
            </div>
            <h4 style={{ color: 'var(--white)', marginBottom: '0.4rem' }}>{c.name}</h4>
            <p style={{ fontSize: '0.82rem', marginBottom: '0.75rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
              {c.description}
            </p>
            <div style={{ fontSize: '0.78rem', color: 'var(--green)' }}>
              ₹{(c.total_contributions || 0).toLocaleString()} raised
            </div>
          </div>
        ))}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999, padding: '1rem' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: 540, padding: '2rem', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ color: 'var(--white)', marginBottom: '1.5rem' }}>{editItem ? 'Edit Charity' : 'Add Charity'}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group"><label className="form-label">Name</label><input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} /></div>
              <div className="form-group"><label className="form-label">Description</label><textarea className="form-input" rows={3} value={form.description} onChange={e => set('description', e.target.value)} style={{ resize: 'vertical' }} /></div>
              <div className="form-group"><label className="form-label">Website URL</label><input className="form-input" type="url" value={form.website_url} onChange={e => set('website_url', e.target.value)} placeholder="https://…" /></div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem', color: 'var(--off-white)' }}>
                  <input type="checkbox" checked={form.is_featured} onChange={e => set('is_featured', e.target.checked)} style={{ accentColor: 'var(--gold)' }} />
                  Featured
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem', color: 'var(--off-white)' }}>
                  <input type="checkbox" checked={form.is_active} onChange={e => set('is_active', e.target.checked)} style={{ accentColor: 'var(--green)' }} />
                  Active
                </label>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveCharity} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
