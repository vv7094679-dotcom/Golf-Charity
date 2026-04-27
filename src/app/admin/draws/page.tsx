'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { generateRandomDraw, generateAlgorithmicDraw, distributePrizes, calculatePrizePool } from '@/lib/draw-engine';
import type { Draw, Score } from '@/types';

export default function AdminDrawsPage() {
  const [draws,      setDraws]      = useState<Draw[]>([]);
  const [allScores,  setAllScores]  = useState<Score[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [drawType,   setDrawType]   = useState<'random' | 'algorithmic'>('random');
  const [simResult,  setSimResult]  = useState<any>(null);
  const [simNumbers, setSimNumbers] = useState<number[]>([]);
  const [saving,     setSaving]     = useState(false);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const [drawRes, scoreRes] = await Promise.all([
        supabase.from('draws').select('*').order('draw_month', { ascending: false }),
        supabase.from('scores').select('*'),
      ]);
      setDraws(drawRes.data || []);
      setAllScores(scoreRes.data || []);
      setLoading(false);
    }
    load();
  }, []);

  async function runSimulation() {
    const supabase = createClient();
    const numbers = drawType === 'random'
      ? generateRandomDraw()
      : generateAlgorithmicDraw(allScores);
    setSimNumbers(numbers);

    // Get all users with 5 scores
    const { data: entries } = await supabase
      .from('profiles')
      .select('id')
      .eq('subscription_status', 'active');

    if (!entries) return;

    const entryData = await Promise.all(entries.map(async p => {
      const { data: scores } = await supabase
        .from('scores').select('score')
        .eq('user_id', p.id).order('played_date', { ascending: false }).limit(5);
      return { id: p.id, user_id: p.id, user_numbers: (scores || []).map(s => s.score) };
    }));

    const validEntries = entryData.filter(e => e.user_numbers.length === 5);
    const pool = calculatePrizePool(validEntries.length * 9.99 * 0.3);
    const result = distributePrizes(validEntries, numbers, pool);
    setSimResult({ ...result.simulation, pool });
  }

  async function publishDraw() {
    if (!simNumbers.length) { alert('Run a simulation first.'); return; }
    setSaving(true);

    const supabase = createClient();
    const month = new Date();
    month.setDate(1);

    const { data: draw, error } = await supabase.from('draws').insert({
      draw_month: month.toISOString().split('T')[0],
      status: 'published',
      draw_type: drawType,
      drawn_numbers: simNumbers,
      jackpot_amount: simResult?.pool?.jackpot || 0,
      pool_4match: simResult?.pool?.pool4 || 0,
      pool_3match: simResult?.pool?.pool3 || 0,
      jackpot_rolled_over: simResult?.winners_5 === 0,
      simulation_results: simResult,
      published_at: new Date().toISOString(),
    }).select().single();

    if (!error && draw) {
      // Snapshot entries and distribute prizes
      const { data: actives } = await supabase.from('profiles').select('id').eq('subscription_status', 'active');
      if (actives) {
        for (const p of actives) {
          const { data: scores } = await supabase.from('scores').select('score').eq('user_id', p.id).order('played_date', { ascending: false }).limit(5);
          const nums = (scores || []).map(s => s.score);
          if (nums.length < 5) continue;

          const pool = calculatePrizePool(actives.length * 9.99 * 0.3);
          const dist = distributePrizes([{ id: '', user_id: p.id, user_numbers: nums }], simNumbers, pool);
          const e = dist.entries[0];

          await supabase.from('draw_entries').insert({
            draw_id: draw.id, user_id: p.id,
            user_numbers: nums, match_count: e.match_count,
            is_winner: e.is_winner, prize_tier: e.prize_tier,
            prize_amount: e.prize_amount,
          });

          // Create winner verification for prize winners
          if (e.is_winner) {
            const { data: entry } = await supabase.from('draw_entries').select('id').eq('draw_id', draw.id).eq('user_id', p.id).single();
            if (entry) {
              await supabase.from('winner_verifications').insert({
                draw_entry_id: entry.id, user_id: p.id,
                status: 'pending', payout_status: 'pending',
              });
            }
          }
        }
      }
      alert('Draw published and entries created!');
      setSimResult(null); setSimNumbers([]);
      const { data: updated } = await supabase.from('draws').select('*').order('draw_month', { ascending: false });
      setDraws(updated || []);
    }
    setSaving(false);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h2 style={{ color: 'var(--white)', marginBottom: '0.3rem' }}>Draw Management</h2>
        <p style={{ fontSize: '0.9rem' }}>Configure, simulate, and publish monthly draws.</p>
      </div>

      {/* Draw config */}
      <div className="card card-gold">
        <h4 style={{ color: 'var(--white)', marginBottom: '1.25rem' }}>Configure Draw</h4>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
          {(['random', 'algorithmic'] as const).map(t => (
            <button key={t} onClick={() => setDrawType(t)} style={{
              padding: '0.85rem 1.5rem', borderRadius: 'var(--radius)',
              background: drawType === t ? 'rgba(255,184,0,0.12)' : 'var(--glass-2)',
              border: `1px solid ${drawType === t ? 'rgba(255,184,0,0.4)' : 'var(--border-2)'}`,
              color: drawType === t ? 'var(--gold)' : 'var(--muted)',
              cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem', transition: 'all var(--transition)',
            }}>
              {t === 'random' ? '🎲 Random Draw' : '📊 Algorithmic (Score-Weighted)'}
            </button>
          ))}
        </div>
        <p style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '1.5rem' }}>
          {drawType === 'random' ? 'Standard lottery: 5 unique numbers drawn randomly from 1–45.' : 'Numbers weighted by frequency of user scores — more matches, more winners.'}
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button className="btn btn-ghost" onClick={runSimulation}>🔍 Run Simulation</button>
          <button className="btn btn-gold" onClick={publishDraw} disabled={saving || !simNumbers.length}>
            {saving ? 'Publishing…' : '🚀 Publish Draw'}
          </button>
        </div>
      </div>

      {/* Simulation result */}
      {simNumbers.length > 0 && (
        <div className="card" style={{ border: '1px solid rgba(255,184,0,0.25)' }}>
          <h4 style={{ color: 'var(--white)', marginBottom: '1rem' }}>Simulation Result</h4>
          <div style={{ marginBottom: '1.25rem' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '0.5rem' }}>DRAWN NUMBERS</div>
            <div style={{ display: 'flex', gap: '0.6rem' }}>
              {simNumbers.map((n, i) => (
                <div key={i} style={{
                  width: 48, height: 48, borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--gold), var(--gold-dim))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'var(--font-head)', fontWeight: 800, color: 'var(--navy)', fontSize: '1rem',
                }}>{n}</div>
              ))}
            </div>
          </div>
          {simResult && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.75rem' }}>
              {[
                { label: 'Total Entries', val: simResult.total_entries },
                { label: '5-Match (Jackpot)', val: simResult.winners_5, color: 'var(--gold)' },
                { label: '4-Match Winners', val: simResult.winners_4, color: 'var(--green)' },
                { label: '3-Match Winners', val: simResult.winners_3, color: 'var(--blue)' },
                { label: 'Jackpot Each', val: `₹${simResult.prize_per_5?.toFixed(2) || 0}`, color: 'var(--gold)' },
              ].map(s => (
                <div key={s.label} style={{ padding: '0.75rem', background: 'var(--glass-2)', borderRadius: 'var(--radius)', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginBottom: '0.3rem', textTransform: 'uppercase' }}>{s.label}</div>
                  <div style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '1.2rem', color: s.color || 'var(--white)' }}>{s.val}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Draw history */}
      <div className="card">
        <h4 style={{ color: 'var(--white)', marginBottom: '1.25rem' }}>Draw History</h4>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Month</th><th>Type</th><th>Numbers</th><th>Status</th><th>Jackpot</th><th>Rollover</th></tr></thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i}>{Array.from({ length: 6 }).map((__, j) => <td key={j}><div className="skeleton" style={{ height: 16 }} /></td>)}</tr>
                ))
              ) : draws.map(d => (
                <tr key={d.id}>
                  <td style={{ color: 'var(--white)', fontWeight: 600 }}>
                    {new Date(d.draw_month).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
                  </td>
                  <td><span className="badge badge-muted" style={{ textTransform: 'capitalize', fontSize: '0.7rem' }}>{d.draw_type}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.3rem' }}>
                      {(d.drawn_numbers || []).map((n, i) => (
                        <span key={i} style={{
                          width: 24, height: 24, borderRadius: '50%', background: 'rgba(255,184,0,0.15)',
                          color: 'var(--gold)', fontSize: '0.7rem', fontWeight: 700,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>{n}</span>
                      ))}
                    </div>
                  </td>
                  <td><span className={`badge ${d.status === 'published' ? 'badge-green' : 'badge-muted'}`} style={{ fontSize: '0.7rem', textTransform: 'capitalize' }}>{d.status}</span></td>
                  <td style={{ fontFamily: 'var(--font-head)', color: 'var(--gold)' }}>₹{(d.jackpot_amount || 0).toFixed(0)}</td>
                  <td>{d.jackpot_rolled_over ? <span className="badge badge-gold" style={{ fontSize: '0.65rem' }}>Rolled</span> : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
