'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Score } from '@/types';

export default function ScoresPage() {
  const [scores,  setScores]  = useState<Score[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving,  setSaving]  = useState(false);
  const [error,   setError]   = useState('');
  const [success, setSuccess] = useState('');
  const [editId,  setEditId]  = useState<string | null>(null);
  const [form,    setForm]    = useState({ score: '', played_date: '' });

  async function loadScores() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from('scores').select('*')
      .eq('user_id', user.id)
      .order('played_date', { ascending: false });
    setScores(data || []);
    setLoading(false);
  }

  useEffect(() => { loadScores(); }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setError(''); setSuccess('');

    const scoreVal = Number(form.score);
    if (scoreVal < 1 || scoreVal > 45) { setError('Score must be between 1 and 45.'); setSaving(false); return; }
    if (!form.played_date) { setError('Please select a date.'); setSaving(false); return; }

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    try {
      if (editId) {
        // Editing existing
        const { error: err } = await supabase.from('scores')
          .update({ score: scoreVal, played_date: form.played_date, updated_at: new Date().toISOString() })
          .eq('id', editId).eq('user_id', user.id);
        if (err) throw err;
        setSuccess('Score updated successfully.');
        setEditId(null);
      } else {
        // Check duplicate date
        const { data: existing } = await supabase.from('scores')
          .select('id').eq('user_id', user.id).eq('played_date', form.played_date).single();
        if (existing) { setError('You already have a score for this date. Edit the existing entry.'); setSaving(false); return; }

        // Insert new score
        const { error: err } = await supabase.from('scores')
          .insert({ user_id: user.id, score: scoreVal, played_date: form.played_date });
        if (err) throw err;

        // Rolling 5-score rule: delete oldest if > 5
        const { data: all } = await supabase.from('scores')
          .select('id, played_date').eq('user_id', user.id)
          .order('played_date', { ascending: true });
        if (all && all.length > 5) {
          await supabase.from('scores').delete().eq('id', all[0].id);
        }
        setSuccess('Score added! Your draw numbers have been updated.');
      }
      setForm({ score: '', played_date: '' });
      await loadScores();
    } catch (err: any) {
      setError(err.message || 'Failed to save score.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this score?')) return;
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from('scores').delete().eq('id', id).eq('user_id', user.id);
    setScores(s => s.filter(sc => sc.id !== id));
  }

  function startEdit(s: Score) {
    setEditId(s.id);
    setForm({ score: String(s.score), played_date: s.played_date });
  }

  const maxDate = new Date().toISOString().split('T')[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header */}
      <div>
        <h2 style={{ color: 'var(--white)', marginBottom: '0.3rem' }}>My Scores</h2>
        <p style={{ fontSize: '0.9rem' }}>Enter your last 5 Stableford rounds. Your most recent 5 become your draw numbers.</p>
      </div>

      {/* Draw Numbers display */}
      <div className="card card-glow">
        <div style={{ marginBottom: '1rem' }}>
          <span className="badge badge-green">Your Current Draw Numbers</span>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {scores.length === 0 ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} style={{
                width: 56, height: 56, borderRadius: '50%',
                background: 'var(--navy-3)', border: '2px dashed var(--border-2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'var(--muted)', fontFamily: 'var(--font-head)', fontWeight: 700,
              }}>?</div>
            ))
          ) : (
            <>
              {scores.map(s => (
                <div key={s.id} style={{
                  width: 56, height: 56, borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--green), var(--green-dim))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'var(--navy)', fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '1.1rem',
                  boxShadow: '0 0 16px rgba(0,255,136,0.3)',
                }}>{s.score}</div>
              ))}
              {scores.length < 5 && Array.from({ length: 5 - scores.length }).map((_, i) => (
                <div key={i} style={{
                  width: 56, height: 56, borderRadius: '50%',
                  background: 'var(--navy-3)', border: '2px dashed var(--border-2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'var(--muted)', fontFamily: 'var(--font-head)', fontWeight: 700,
                }}>?</div>
              ))}
            </>
          )}
        </div>
        <p style={{ marginTop: '0.75rem', fontSize: '0.8rem' }}>
          {scores.length < 5 ? `Add ${5 - scores.length} more score${5 - scores.length !== 1 ? 's' : ''} to fill your draw entry.` : 'You have a full draw entry! ✓'}
        </p>
      </div>

      {/* Score entry form */}
      <div className="card">
        <h4 style={{ color: 'var(--white)', marginBottom: '1.25rem' }}>
          {editId ? 'Edit Score' : 'Add New Score'}
        </h4>

        {error && <div style={{ padding: '0.75rem 1rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius)', color: 'var(--red)', fontSize: '0.9rem', marginBottom: '1rem' }}>{error}</div>}
        {success && <div style={{ padding: '0.75rem 1rem', background: 'rgba(0,255,136,0.08)', border: '1px solid rgba(0,255,136,0.25)', borderRadius: 'var(--radius)', color: 'var(--green)', fontSize: '0.9rem', marginBottom: '1rem' }}>{success}</div>}

        <form onSubmit={handleSave} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div className="form-group" style={{ flex: 1, minWidth: 160 }}>
            <label className="form-label">Stableford Score (1–45)</label>
            <input id="score-input" type="number" className="form-input" min={1} max={45}
              placeholder="e.g. 36" value={form.score} onChange={e => setForm(f => ({ ...f, score: e.target.value }))} required />
          </div>
          <div className="form-group" style={{ flex: 1, minWidth: 180 }}>
            <label className="form-label">Date Played</label>
            <input id="score-date" type="date" className="form-input" max={maxDate}
              value={form.played_date} onChange={e => setForm(f => ({ ...f, played_date: e.target.value }))} required />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {editId && (
              <button type="button" className="btn btn-ghost" onClick={() => { setEditId(null); setForm({ score: '', played_date: '' }); }}>
                Cancel
              </button>
            )}
            <button id="score-submit" type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : editId ? 'Update Score' : '+ Add Score'}
            </button>
          </div>
        </form>
        <p className="form-hint" style={{ marginTop: '0.75rem' }}>Only one score per date. A new score replaces the oldest when you have 5.</p>
      </div>

      {/* Scores list */}
      <div className="card">
        <h4 style={{ color: 'var(--white)', marginBottom: '1.25rem' }}>Score History</h4>
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 52, borderRadius: 'var(--radius)' }} />)}
          </div>
        ) : scores.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '2rem 0', fontSize: '0.9rem' }}>No scores yet. Add your first round above.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {scores.map((s, i) => (
              <div key={s.id} style={{
                display: 'flex', alignItems: 'center', gap: '1rem',
                padding: '0.85rem 1rem', borderRadius: 'var(--radius)',
                background: 'var(--glass-2)', border: `1px solid ${i === 0 ? 'rgba(0,255,136,0.15)' : 'var(--border)'}`,
              }}>
                <div style={{
                  width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
                  background: i === 0 ? 'linear-gradient(135deg, var(--green), var(--green-dim))' : 'var(--navy-3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '0.95rem',
                  color: i === 0 ? 'var(--navy)' : 'var(--white)',
                }}>
                  {s.score}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--white)' }}>{s.score} Stableford Points</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                    {new Date(s.played_date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                  </div>
                </div>
                {i === 0 && <span className="badge badge-green" style={{ fontSize: '0.65rem' }}>Latest</span>}
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => startEdit(s)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
