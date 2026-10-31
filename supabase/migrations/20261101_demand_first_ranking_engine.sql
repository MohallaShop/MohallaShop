-- ==============================================================================
-- MOHALLASHOP PRODUCTION MIGRATION
-- File: 20261101_demand_first_ranking_engine.sql
-- Description: Production-ready Demand-First Intelligent Product Ranking Engine.
--              Includes product events, profit metrics, ranking scores, config,
--              daily snapshots, and manual overrides with strict RLS and least-privilege
--              PostgREST Data API grants (Supabase Oct 2026 privilege policy).
-- ==============================================================================

-- 1. Ensure Schema Usage
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- 2. Create Product Events Table (Customer session & interaction events)
CREATE TABLE IF NOT EXISTS public.product_events (
  id BIGSERIAL PRIMARY KEY,
  customer_id BIGINT REFERENCES public.users(id) ON DELETE SET NULL,
  product_id BIGINT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  seller_id BIGINT REFERENCES public.sellers(id) ON DELETE SET NULL,
  session_id TEXT NOT NULL,
  event_type TEXT NOT NULL, -- 'view', 'add_to_cart', 'purchase'
  delivery_zone_id BIGINT REFERENCES public.delivery_zones(id) ON DELETE SET NULL,
  event_timestamp TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. Create Product Profit Metrics Table
CREATE TABLE IF NOT EXISTS public.product_profit_metrics (
  id BIGSERIAL PRIMARY KEY,
  product_id BIGINT NOT NULL UNIQUE REFERENCES public.products(id) ON DELETE CASCADE,
  seller_id BIGINT REFERENCES public.sellers(id) ON DELETE SET NULL,
  calculation_period TEXT NOT NULL DEFAULT '7d',
  platform_contribution NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  seller_contribution NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  contribution_margin NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
  unit_cogs NUMERIC(10, 2) DEFAULT NULL,
  data_completeness TEXT NOT NULL DEFAULT 'complete', -- 'complete', 'estimated', 'incomplete'
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. Create Product Ranking Scores Table
CREATE TABLE IF NOT EXISTS public.product_ranking_scores (
  id BIGSERIAL PRIMARY KEY,
  product_id BIGINT NOT NULL UNIQUE REFERENCES public.products(id) ON DELETE CASCADE,
  category_id TEXT,
  delivery_zone_id BIGINT,
  demand_score NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
  conversion_score NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
  profit_score NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
  momentum_score NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
  availability_score NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
  final_score NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
  ranking_class TEXT NOT NULL DEFAULT 'new_product', -- 'star_product', 'customer_favorite', 'profit_opportunity', 'low_performer', 'new_product'
  reason TEXT,
  calculated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 5. Create Ranking Config Table
CREATE TABLE IF NOT EXISTS public.ranking_config (
  id BIGSERIAL PRIMARY KEY,
  ranking_strategy TEXT NOT NULL DEFAULT 'demand_first',
  scoring_weights JSONB NOT NULL DEFAULT '{"demand":0.50,"conversion":0.15,"profit":0.20,"momentum":0.10,"availability":0.05}'::jsonb,
  minimum_data_thresholds JSONB NOT NULL DEFAULT '{"min_sessions_for_conversion":5,"min_units_for_star":5}'::jsonb,
  seller_diversity_settings JSONB NOT NULL DEFAULT '{"max_consecutive_same_seller":2,"diversity_enabled":true}'::jsonb,
  profit_metric TEXT NOT NULL DEFAULT 'platform_contribution',
  auto_ranking_enabled SMALLINT NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_by TEXT DEFAULT 'system'
);

-- 6. Create Daily Snapshot Table for Analytics & History
CREATE TABLE IF NOT EXISTS public.product_ranking_daily (
  id BIGSERIAL PRIMARY KEY,
  product_id BIGINT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  snapshot_date DATE NOT NULL,
  final_score NUMERIC(5, 2) NOT NULL,
  ranking_position INT NOT NULL,
  demand_metrics JSONB,
  contribution_metrics JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 7. Create Product Ranking Overrides Table
CREATE TABLE IF NOT EXISTS public.product_ranking_overrides (
  id BIGSERIAL PRIMARY KEY,
  product_id BIGINT NOT NULL UNIQUE REFERENCES public.products(id) ON DELETE CASCADE,
  override_type TEXT NOT NULL, -- 'pin', 'exclude'
  pin_position INT DEFAULT NULL,
  reason TEXT,
  admin_id BIGINT REFERENCES public.admin_users(id) ON DELETE SET NULL,
  admin_name TEXT,
  expires_at TIMESTAMPTZ DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 8. Indexes for High-Velocity Read Performance
CREATE INDEX IF NOT EXISTS idx_product_events_pid ON public.product_events(product_id);
CREATE INDEX IF NOT EXISTS idx_product_events_sess ON public.product_events(session_id);
CREATE INDEX IF NOT EXISTS idx_product_events_ts ON public.product_events(event_timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_ranking_scores_final ON public.product_ranking_scores(final_score DESC);
CREATE INDEX IF NOT EXISTS idx_ranking_scores_class ON public.product_ranking_scores(ranking_class);
CREATE INDEX IF NOT EXISTS idx_ranking_daily_date ON public.product_ranking_daily(snapshot_date DESC);

-- 9. Row Level Security (RLS) Policies
ALTER TABLE public.product_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_profit_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_ranking_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ranking_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_ranking_daily ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_ranking_overrides ENABLE ROW LEVEL SECURITY;

-- Product Events: Anon and authenticated can insert their own events; Service role has full access
CREATE POLICY p_events_insert_anon ON public.product_events FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY p_events_insert_auth ON public.product_events FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY p_events_admin_all ON public.product_events FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Product Ranking Scores: Publicly readable; Only service_role can update/insert
CREATE POLICY p_scores_read_public ON public.product_ranking_scores FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY p_scores_admin_all ON public.product_ranking_scores FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Profit Metrics: Strictly protected financial data; Only service_role / internal admins
CREATE POLICY p_profit_admin_only ON public.product_profit_metrics FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Ranking Config: Publicly readable config; Only service_role can modify
CREATE POLICY p_config_read_public ON public.ranking_config FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY p_config_admin_all ON public.ranking_config FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Daily Snapshots: Service role access only
CREATE POLICY p_daily_admin_all ON public.product_ranking_daily FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Overrides: Service role access only
CREATE POLICY p_overrides_admin_all ON public.product_ranking_overrides FOR ALL TO service_role USING (true) WITH CHECK (true);

-- 10. Explicit Least-Privilege Grants (PostgREST Data API Security)
GRANT SELECT ON TABLE public.product_ranking_scores TO anon, authenticated;
GRANT SELECT ON TABLE public.ranking_config TO anon, authenticated;
GRANT INSERT ON TABLE public.product_events TO anon, authenticated;

GRANT ALL ON TABLE public.product_events TO service_role;
GRANT ALL ON TABLE public.product_profit_metrics TO service_role;
GRANT ALL ON TABLE public.product_ranking_scores TO service_role;
GRANT ALL ON TABLE public.ranking_config TO service_role;
GRANT ALL ON TABLE public.product_ranking_daily TO service_role;
GRANT ALL ON TABLE public.product_ranking_overrides TO service_role;

GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
