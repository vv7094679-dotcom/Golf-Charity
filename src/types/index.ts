// Database types matching Supabase schema

export type SubscriptionStatus = 'active' | 'inactive' | 'lapsed' | 'cancelled';
export type SubscriptionPlan   = 'monthly' | 'yearly';
export type DrawStatus         = 'draft' | 'simulation' | 'published';
export type DrawType           = 'random' | 'algorithmic';
export type PayoutStatus       = 'pending' | 'paid';
export type VerificationStatus = 'pending' | 'approved' | 'rejected';
export type PrizeTier          = 5 | 4 | 3;

export interface Profile {
  id: string;
  full_name: string;
  avatar_url: string | null;
  phone: string | null;
  subscription_status: SubscriptionStatus;
  subscription_plan: SubscriptionPlan | null;
  subscription_end_date: string | null;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  charity_id: string | null;
  charity_percentage: number;
  created_at: string;
  updated_at: string;
}

export interface Score {
  id: string;
  user_id: string;
  score: number;
  played_date: string;
  created_at: string;
  updated_at: string;
}

export interface Charity {
  id: string;
  name: string;
  description: string;
  logo_url: string | null;
  banner_url: string | null;
  website_url: string | null;
  is_featured: boolean;
  is_active: boolean;
  total_contributions: number;
  upcoming_events: CharityEvent[];
  created_at: string;
  updated_at: string;
}

export interface CharityEvent {
  title: string;
  date: string;
  location: string;
  description?: string;
}

export interface Draw {
  id: string;
  draw_month: string;
  status: DrawStatus;
  draw_type: DrawType;
  drawn_numbers: number[];
  jackpot_amount: number;
  pool_4match: number;
  pool_3match: number;
  jackpot_rolled_over: boolean;
  simulation_results: SimulationResult | null;
  published_at: string | null;
  created_at: string;
}

export interface SimulationResult {
  total_entries: number;
  winners_5: number;
  winners_4: number;
  winners_3: number;
  prize_per_5: number;
  prize_per_4: number;
  prize_per_3: number;
}

export interface DrawEntry {
  id: string;
  draw_id: string;
  user_id: string;
  user_numbers: number[];
  match_count: number;
  is_winner: boolean;
  prize_tier: PrizeTier | null;
  prize_amount: number;
  created_at: string;
  profile?: Profile;
}

export interface WinnerVerification {
  id: string;
  draw_entry_id: string;
  user_id: string;
  proof_url: string | null;
  status: VerificationStatus;
  admin_notes: string | null;
  payout_status: PayoutStatus;
  submitted_at: string | null;
  reviewed_at: string | null;
  paid_at: string | null;
  draw_entry?: DrawEntry;
  profile?: Profile;
}

export interface Donation {
  id: string;
  user_id: string;
  charity_id: string;
  amount: number;
  type: 'subscription_share' | 'voluntary';
  stripe_payment_intent_id: string | null;
  created_at: string;
  charity?: Charity;
}

export interface PrizePool {
  id: string;
  draw_id: string;
  total_pool: number;
  jackpot_pool: number;
  pool_4match: number;
  pool_3match: number;
  carried_jackpot: number;
  calculated_at: string;
}

// ─── Computed / UI types ───────────────────────────────────

export interface DashboardStats {
  subscription_status: SubscriptionStatus;
  subscription_plan: SubscriptionPlan | null;
  subscription_end_date: string | null;
  scores: Score[];
  next_draw: Draw | null;
  total_entries: number;
  total_winnings: number;
  charity: Charity | null;
  charity_percentage: number;
}
