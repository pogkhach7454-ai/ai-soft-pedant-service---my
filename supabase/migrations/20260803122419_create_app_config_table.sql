/*
# Create app_config table for persistent API key storage

## Purpose
Stores the AI provider API keys and voice settings so they survive across
different devices and IP addresses. Previously keys were stored only in
browser localStorage which is scoped per-origin and lost when the IP or
device changes. Now they are synced to Supabase with localStorage as a
local cache for offline/fast access.

## New Tables
- `app_config`
  - `id` (int, primary key, always 1 — single-row config table)
  - `config_json` (jsonb, stores the full ApiKeysConfig object)
  - `updated_at` (timestamptz, auto-updated on change)

## Security
- RLS enabled on `app_config`.
- This is a single-tenant app with no sign-in screen, so anon+authenticated
  roles get full CRUD access. The data is intentionally shared/public
  application configuration (API keys are entered by the operator and
  stored as-is; this is a private tool, not a multi-user SaaS).

## Notes
1. Single-row design: `id` defaults to 1 and has a UNIQUE constraint,
   so there is always exactly one config row.
2. `updated_at` is set automatically on every insert/update.
*/

CREATE TABLE IF NOT EXISTS app_config (
  id int PRIMARY KEY DEFAULT 1,
  config_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT single_row CHECK (id = 1)
);

ALTER TABLE app_config ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_app_config" ON app_config;
CREATE POLICY "anon_select_app_config" ON app_config FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_app_config" ON app_config;
CREATE POLICY "anon_insert_app_config" ON app_config FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_app_config" ON app_config;
CREATE POLICY "anon_update_app_config" ON app_config FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_app_config" ON app_config;
CREATE POLICY "anon_delete_app_config" ON app_config FOR DELETE
  TO anon, authenticated USING (true);
