/**
 * Draw Engine
 * Supports: random draw and algorithmic (score-frequency weighted) draw.
 * Matching: 3-match, 4-match, 5-match prize tiers.
 * Prize Pool: 40% jackpot / 35% 4-match / 25% 3-match (PRD §07)
 */

import type { Score, DrawEntry, SimulationResult } from '@/types';

const MIN_SCORE = 1;
const MAX_SCORE = 45;
const DRAW_COUNT = 5;

// ─── Number Generation ────────────────────────────────────

/** Standard lottery-style: 5 unique random numbers 1–45 */
export function generateRandomDraw(): number[] {
  const pool = Array.from({ length: MAX_SCORE }, (_, i) => i + 1);
  const picked: number[] = [];
  for (let i = 0; i < DRAW_COUNT; i++) {
    const idx = Math.floor(Math.random() * (pool.length - i));
    picked.push(pool[idx]);
    // swap to end to avoid re-picking
    [pool[idx], pool[pool.length - 1 - i]] = [pool[pool.length - 1 - i], pool[idx]];
  }
  return picked.sort((a, b) => a - b);
}

/**
 * Algorithmic draw: weighted by how frequently each score value
 * appears across all active users' recent scores. Higher frequency
 * = higher chance of being drawn, creating more winners.
 */
export function generateAlgorithmicDraw(allScores: Score[]): number[] {
  // Build frequency map
  const freq: Record<number, number> = {};
  for (let n = MIN_SCORE; n <= MAX_SCORE; n++) freq[n] = 1; // base weight
  for (const s of allScores) {
    if (s.score >= MIN_SCORE && s.score <= MAX_SCORE) freq[s.score] += 2;
  }

  // Weighted reservoir sampling
  const picked = new Set<number>();
  while (picked.size < DRAW_COUNT) {
    const totalWeight = Object.entries(freq)
      .filter(([n]) => !picked.has(Number(n)))
      .reduce((sum, [, w]) => sum + w, 0);
    let rand = Math.random() * totalWeight;
    for (const [n, w] of Object.entries(freq)) {
      const num = Number(n);
      if (picked.has(num)) continue;
      rand -= w;
      if (rand <= 0) { picked.add(num); break; }
    }
  }
  return Array.from(picked).sort((a, b) => a - b);
}

// ─── Matching ─────────────────────────────────────────────

/** Count how many user scores appear in drawn numbers */
export function matchScores(drawnNumbers: number[], userNumbers: number[]): number {
  const drawnSet = new Set(drawnNumbers);
  return userNumbers.filter(n => drawnSet.has(n)).length;
}

/** Return prize tier (5/4/3) or null */
export function getPrizeTier(matchCount: number): 5 | 4 | 3 | null {
  if (matchCount >= 5) return 5;
  if (matchCount === 4) return 4;
  if (matchCount === 3) return 3;
  return null;
}

// ─── Prize Calculation ────────────────────────────────────

export interface PrizePoolBreakdown {
  jackpot: number;    // 40% - tier 5
  pool4: number;      // 35% - tier 4
  pool3: number;      // 25% - tier 3
  total: number;
}

/** Calculate pool breakdown from total revenue */
export function calculatePrizePool(
  totalPool: number,
  carriedJackpot: number = 0
): PrizePoolBreakdown {
  const jackpot = totalPool * 0.4 + carriedJackpot;
  return {
    jackpot,
    pool4: totalPool * 0.35,
    pool3: totalPool * 0.25,
    total: totalPool + carriedJackpot,
  };
}

export interface PrizeDistribution {
  entries: Array<DrawEntry & { prize_amount: number; prize_tier: 5 | 4 | 3 | null; match_count: number }>;
  jackpot_rolled_over: boolean;
  simulation: SimulationResult;
}

/** Distribute prizes across matched entries */
export function distributePrizes(
  entries: Array<{ id: string; user_id: string; user_numbers: number[] }>,
  drawnNumbers: number[],
  pool: PrizePoolBreakdown
): PrizeDistribution {
  const enriched = entries.map(e => {
    const match_count = matchScores(drawnNumbers, e.user_numbers);
    const prize_tier  = getPrizeTier(match_count);
    return { ...e, match_count, prize_tier, is_winner: prize_tier !== null, prize_amount: 0, draw_id: '' };
  });

  const w5 = enriched.filter(e => e.prize_tier === 5);
  const w4 = enriched.filter(e => e.prize_tier === 4);
  const w3 = enriched.filter(e => e.prize_tier === 3);

  const jackpot_rolled_over = w5.length === 0;

  // Assign prize amounts — split equally within tier
  w5.forEach(e => { e.prize_amount = w5.length ? pool.jackpot / w5.length : 0; });
  w4.forEach(e => { e.prize_amount = w4.length ? pool.pool4  / w4.length : 0; });
  w3.forEach(e => { e.prize_amount = w3.length ? pool.pool3  / w3.length : 0; });

  const simulation: SimulationResult = {
    total_entries: entries.length,
    winners_5: w5.length,
    winners_4: w4.length,
    winners_3: w3.length,
    prize_per_5: w5.length ? pool.jackpot / w5.length : pool.jackpot,
    prize_per_4: w4.length ? pool.pool4   / w4.length : 0,
    prize_per_3: w3.length ? pool.pool3   / w3.length : 0,
  };

  return { entries: enriched as any, jackpot_rolled_over, simulation };
}

// ─── Subscription revenue → pool ─────────────────────────

const MONTHLY_PRICE = 9.99;
const YEARLY_PRICE  = 99.99;
const POOL_SHARE    = 0.30;  // 30% of subscription goes to prize pool
const CHARITY_SHARE = 0.10; // 10% minimum to charity

export function calcMonthlyPool(activeSubscribers: number, yearlySubscribers: number): number {
  const monthlyRevenue = activeSubscribers * MONTHLY_PRICE;
  const yearlyMonthly  = yearlySubscribers * (YEARLY_PRICE / 12);
  return (monthlyRevenue + yearlyMonthly) * POOL_SHARE;
}

export function calcMonthlyCharity(
  activeSubscribers: number,
  yearlySubscribers: number,
  avgCharityPct: number = CHARITY_SHARE
): number {
  const monthlyRevenue = activeSubscribers * MONTHLY_PRICE;
  const yearlyMonthly  = yearlySubscribers * (YEARLY_PRICE / 12);
  return (monthlyRevenue + yearlyMonthly) * avgCharityPct;
}
