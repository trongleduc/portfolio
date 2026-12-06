-- Adds the project category, the architecture book, the integrations page and certificates.
-- Non-destructive: run it on a database that already has the original 9 tables.
-- (supabase/schema.sql + seed.sql remain the source of truth for a full reset.)

ALTER TABLE projects ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'personal';

CREATE TABLE IF NOT EXISTS architecture (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  name_vi TEXT,
  logo_url TEXT,
  description TEXT,
  description_vi TEXT,
  points TEXT[] NOT NULL DEFAULT '{}',
  points_vi TEXT[] NOT NULL DEFAULT '{}',
  used_in TEXT[] NOT NULL DEFAULT '{}',
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS integrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  logo_url TEXT,
  category TEXT NOT NULL DEFAULT 'payments',
  description TEXT,
  description_vi TEXT,
  used_in TEXT[] NOT NULL DEFAULT '{}',
  website_url TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  title_vi TEXT,
  issuer TEXT,
  issuer_vi TEXT,
  issue_date DATE,
  credential_id TEXT,
  credential_url TEXT,
  file_url TEXT,
  description TEXT,
  description_vi TEXT,
  is_hidden BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE architecture ENABLE ROW LEVEL SECURITY;
ALTER TABLE integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read" ON architecture FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admin write" ON architecture FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Public read" ON integrations FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admin write" ON integrations FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Public read" ON certificates FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admin write" ON certificates FOR ALL TO authenticated USING (true) WITH CHECK (true);

GRANT SELECT ON architecture, integrations, certificates TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON architecture, integrations, certificates TO authenticated;
GRANT ALL ON architecture, integrations, certificates TO service_role;

NOTIFY pgrst, 'reload schema';
