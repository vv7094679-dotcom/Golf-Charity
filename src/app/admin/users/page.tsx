'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function AdminUsersPage() {
  const [users,   setUsers]   = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState('');
  const [filter,  setFilter]  = useState('all');
  const [editUser,setEditUser]= useState<any>(null);

  useEffect(() => { loadUsers(); }, []);

  async function loadUsers() {
    const supabase = createClient();
    const { data } = await supabase
      .from('profiles')
      .select('*, scores:scores(count)')
      .order('created_at', { ascending: false });
    setUsers(data || []);
    setLoading(false);
  }

  async function saveUser(id: string, updates: any) {
    const supabase = createClient();
    await supabase.from('profiles').update({ ...updates, updated_at: new Date().toISOString() }).eq('id', id);
    setEditUser(null);
    loadUsers();
  }

  const filtered = users.filter(u => {
    const matchSearch = !search || u.full_name?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || u.subscription_status === filter;
    return matchSearch && matchFilter;
  });

  const statusBadge = (s: string) => {
    const map: Record<string, string> = { active: 'badge-green', inactive: 'badge-muted', lapsed: 'badge-red', cancelled: 'badge-red' };
    return map[s] || 'badge-muted';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h2 style={{ color: 'var(--white)', marginBottom: '0.3rem' }}>User Management</h2>
        <p style={{ fontSize: '0.9rem' }}>View and manage all platform users and their subscriptions.</p>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <input className="form-input" placeholder="Search by name…" value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 260 }} />
        <select className="form-input" value={filter} onChange={e => setFilter(e.target.value)} style={{ maxWidth: 180 }}>
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="lapsed">Lapsed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <div className="badge badge-muted" style={{ alignSelf: 'center', padding: '0.5rem 0.85rem' }}>{filtered.length} users</div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Status</th>
              <th>Plan</th>
              <th>Scores</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i}>
                  {Array.from({ length: 6 }).map((__, j) => (
                    <td key={j}><div className="skeleton" style={{ height: 18, borderRadius: 4 }} /></td>
                  ))}
                </tr>
              ))
            ) : filtered.map(u => (
              <tr key={u.id}>
                <td>
                  <div style={{ fontWeight: 600, color: 'var(--white)', fontSize: '0.9rem' }}>{u.full_name || 'Unknown'}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{u.id.slice(0, 8)}…</div>
                </td>
                <td>
                  <span className={`badge ${statusBadge(u.subscription_status)}`} style={{ textTransform: 'capitalize', fontSize: '0.7rem' }}>
                    {u.subscription_status || 'inactive'}
                  </span>
                </td>
                <td style={{ textTransform: 'capitalize', fontSize: '0.85rem', color: 'var(--off-white)' }}>
                  {u.subscription_plan || '—'}
                </td>
                <td style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>
                  {u.scores?.[0]?.count ?? 0}
                </td>
                <td style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>
                  {new Date(u.created_at).toLocaleDateString('en-GB')}
                </td>
                <td>
                  <button className="btn btn-ghost btn-sm" onClick={() => setEditUser(u)}>Edit</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit modal */}
      {editUser && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999, padding: '1rem',
        }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: 480, padding: '2rem' }}>
            <h3 style={{ color: 'var(--white)', marginBottom: '1.5rem' }}>Edit User</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" defaultValue={editUser.full_name} id="edit-name" />
              </div>
              <div className="form-group">
                <label className="form-label">Subscription Status</label>
                <select className="form-input" defaultValue={editUser.subscription_status} id="edit-status">
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="lapsed">Lapsed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Plan</label>
                <select className="form-input" defaultValue={editUser.subscription_plan || ''} id="edit-plan">
                  <option value="">None</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setEditUser(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={() => {
                saveUser(editUser.id, {
                  full_name: (document.getElementById('edit-name') as HTMLInputElement)?.value,
                  subscription_status: (document.getElementById('edit-status') as HTMLSelectElement)?.value,
                  subscription_plan: (document.getElementById('edit-plan') as HTMLSelectElement)?.value || null,
                });
              }}>Save Changes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
