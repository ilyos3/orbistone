-- ORBISTONE Row-Level Security (RLS) Policies & Extended Tables

CREATE TABLE IF NOT EXISTS reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id UUID REFERENCES organisations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'research', -- 'research' | 'portfolio' | 'corporate_finance' | 'ai_studio'
  summary TEXT NOT NULL DEFAULT '',
  payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS system_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'info',
  message TEXT NOT NULL,
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reports_user_created ON reports(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_system_events_created ON system_events(created_at DESC);

-- Enable RLS on customer/tenant-scoped tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE organisations ENABLE ROW LEVEL SECURITY;
ALTER TABLE organisation_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolios ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_holdings ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_cash_balances ENABLE ROW LEVEL SECURITY;
ALTER TABLE watchlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE watchlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE forecasts ENABLE ROW LEVEL SECURITY;
ALTER TABLE valuation_models ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Profile & Preferences policies
DROP POLICY IF EXISTS profiles_self_select ON profiles;
CREATE POLICY profiles_self_select ON profiles FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS profiles_self_update ON profiles;
CREATE POLICY profiles_self_update ON profiles FOR UPDATE USING (auth.uid() = id);

DROP POLICY IF EXISTS preferences_self_all ON user_preferences;
CREATE POLICY preferences_self_all ON user_preferences FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Organisation & Membership policies
DROP POLICY IF EXISTS orgs_member_select ON organisations;
CREATE POLICY orgs_member_select ON organisations FOR SELECT USING (
  owner_id = auth.uid()
  OR EXISTS (
    SELECT 1 FROM organisation_members m
    WHERE m.organisation_id = organisations.id AND m.user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS org_members_select ON organisation_members;
CREATE POLICY org_members_select ON organisation_members FOR SELECT USING (user_id = auth.uid());

-- Owner/Tenant scoped policies for user-owned records
DROP POLICY IF EXISTS watchlists_owner_all ON watchlists;
CREATE POLICY watchlists_owner_all ON watchlists FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS watchlist_items_owner_all ON watchlist_items;
CREATE POLICY watchlist_items_owner_all ON watchlist_items FOR ALL USING (
  EXISTS (SELECT 1 FROM watchlists w WHERE w.id = watchlist_items.watchlist_id AND w.user_id = auth.uid())
);

DROP POLICY IF EXISTS budgets_owner_all ON budgets;
CREATE POLICY budgets_owner_all ON budgets FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS budget_lines_owner_all ON budget_lines;
CREATE POLICY budget_lines_owner_all ON budget_lines FOR ALL USING (
  EXISTS (SELECT 1 FROM budgets b WHERE b.id = budget_lines.budget_id AND b.user_id = auth.uid())
);

DROP POLICY IF EXISTS forecasts_owner_all ON forecasts;
CREATE POLICY forecasts_owner_all ON forecasts FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS valuation_models_owner_all ON valuation_models;
CREATE POLICY valuation_models_owner_all ON valuation_models FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS ai_conversations_owner_all ON ai_conversations;
CREATE POLICY ai_conversations_owner_all ON ai_conversations FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS ai_messages_owner_all ON ai_messages;
CREATE POLICY ai_messages_owner_all ON ai_messages FOR ALL USING (
  EXISTS (SELECT 1 FROM ai_conversations c WHERE c.id = ai_messages.conversation_id AND c.user_id = auth.uid())
);

DROP POLICY IF EXISTS reports_owner_all ON reports;
CREATE POLICY reports_owner_all ON reports FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS notifications_owner_all ON notifications;
CREATE POLICY notifications_owner_all ON notifications FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS portfolios_owner_all ON portfolios;
CREATE POLICY portfolios_owner_all ON portfolios FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS portfolio_holdings_owner_all ON portfolio_holdings;
CREATE POLICY portfolio_holdings_owner_all ON portfolio_holdings FOR ALL USING (
  EXISTS (SELECT 1 FROM portfolios p WHERE p.id = portfolio_holdings.portfolio_id AND p.user_id = auth.uid())
);

DROP POLICY IF EXISTS portfolio_transactions_owner_all ON portfolio_transactions;
CREATE POLICY portfolio_transactions_owner_all ON portfolio_transactions FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS portfolio_cash_owner_all ON portfolio_cash_balances;
CREATE POLICY portfolio_cash_owner_all ON portfolio_cash_balances FOR ALL USING (
  EXISTS (SELECT 1 FROM portfolios p WHERE p.id = portfolio_cash_balances.portfolio_id AND p.user_id = auth.uid())
);

DROP POLICY IF EXISTS audit_logs_actor_select ON audit_logs;
CREATE POLICY audit_logs_actor_select ON audit_logs FOR SELECT USING (actor_user_id = auth.uid());
