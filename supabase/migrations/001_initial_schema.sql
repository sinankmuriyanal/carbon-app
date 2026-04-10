-- Carbon App — Initial Schema
-- Run this in the Supabase SQL editor for your project (create project in eu-west-2 for UK GDPR)

-- ============================================================
-- PROFILES (extends auth.users)
-- ============================================================
CREATE TABLE profiles (
  id                UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  company_name      TEXT,
  company_size      TEXT CHECK (company_size IN ('micro', 'small', 'medium')),
  industry          TEXT,
  role              TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  subscription_tier TEXT NOT NULL DEFAULT 'free' CHECK (subscription_tier IN ('free', 'starter', 'business')),
  stripe_customer_id TEXT UNIQUE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- SUBSCRIPTIONS
-- ============================================================
CREATE TABLE subscriptions (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  stripe_subscription_id TEXT UNIQUE,
  stripe_price_id        TEXT,
  tier                   TEXT NOT NULL CHECK (tier IN ('starter', 'business')),
  status                 TEXT NOT NULL CHECK (status IN ('active', 'canceled', 'past_due', 'trialing')),
  current_period_start   TIMESTAMPTZ,
  current_period_end     TIMESTAMPTZ,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- DOCUMENTS
-- ============================================================
CREATE TABLE documents (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  file_name  TEXT NOT NULL,
  file_path  TEXT NOT NULL,
  file_size  INTEGER,
  bill_type  TEXT NOT NULL CHECK (bill_type IN ('electricity', 'gas', 'water', 'fuel')),
  supplier   TEXT,
  bill_date  DATE,
  status     TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'done', 'error')),
  ocr_raw    JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- CALCULATIONS
-- ============================================================
CREATE TABLE calculations (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id     UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  user_id         UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  bill_type       TEXT NOT NULL,
  usage_value     NUMERIC,
  usage_unit      TEXT CHECK (usage_unit IN ('kWh', 'm3', 'L')),
  cost_gbp        NUMERIC,
  emission_factor NUMERIC,
  co2_kg          NUMERIC,
  period_start    DATE,
  period_end      DATE,
  notes           TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- EMISSION FACTORS (DEFRA — admin editable)
-- ============================================================
CREATE TABLE emission_factors (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fuel_type    TEXT NOT NULL,
  factor_value NUMERIC NOT NULL,
  unit         TEXT NOT NULL,
  source       TEXT DEFAULT 'DEFRA 2024',
  valid_from   DATE,
  valid_to     DATE,
  is_active    BOOLEAN NOT NULL DEFAULT TRUE,
  updated_by   UUID REFERENCES profiles(id),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed DEFRA 2024 values
INSERT INTO emission_factors (fuel_type, factor_value, unit, source, valid_from, is_active) VALUES
  ('electricity', 0.20705, 'kWh', 'DEFRA 2024', '2024-01-01', TRUE),
  ('gas',         0.18254, 'kWh', 'DEFRA 2024', '2024-01-01', TRUE),
  ('water',       0.149,   'm3',  'DEFRA 2024', '2024-01-01', TRUE),
  ('diesel',      2.51098, 'L',   'DEFRA 2024', '2024-01-01', TRUE),
  ('petrol',      2.31392, 'L',   'DEFRA 2024', '2024-01-01', TRUE);

-- ============================================================
-- REPORTS
-- ============================================================
CREATE TABLE reports (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title        TEXT,
  period_start DATE,
  period_end   DATE,
  total_co2_kg NUMERIC,
  file_path    TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE profiles         ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions    ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents        ENABLE ROW LEVEL SECURITY;
ALTER TABLE calculations     ENABLE ROW LEVEL SECURITY;
ALTER TABLE emission_factors ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports          ENABLE ROW LEVEL SECURITY;

-- Profiles: users can only see/edit their own
CREATE POLICY "Users can view own profile"   ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Subscriptions
CREATE POLICY "Users can view own subscriptions" ON subscriptions FOR SELECT USING (auth.uid() = user_id);

-- Documents
CREATE POLICY "Users can view own documents"   ON documents FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own documents" ON documents FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own documents" ON documents FOR UPDATE USING (auth.uid() = user_id);

-- Calculations
CREATE POLICY "Users can view own calculations"   ON calculations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own calculations" ON calculations FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Emission factors: everyone can read (public reference data)
CREATE POLICY "Anyone can read emission factors" ON emission_factors FOR SELECT USING (TRUE);

-- Reports
CREATE POLICY "Users can view own reports"   ON reports FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own reports" ON reports FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX idx_documents_user_id    ON documents(user_id);
CREATE INDEX idx_documents_status     ON documents(status);
CREATE INDEX idx_calculations_user_id ON calculations(user_id);
CREATE INDEX idx_calculations_period  ON calculations(period_start, period_end);
CREATE INDEX idx_reports_user_id      ON reports(user_id);
