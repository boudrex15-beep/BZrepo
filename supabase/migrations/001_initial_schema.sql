-- ============================================================
-- Blue Zinc: Initial Schema
-- Run this in the Supabase SQL Editor for your project
-- ============================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ── surveys ─────────────────────────────────────────────────
create table surveys (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid references auth.users(id) on delete cascade not null,
  name            text not null default 'Untitled survey',
  slug            text unique,
  status          text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  theme_preset    text not null default 'cleanV2',
  scenes          jsonb not null default '[]'::jsonb,
  logic           jsonb not null default '{"rules":[]}'::jsonb,
  distribution    jsonb not null default '{"shortLink":null,"embedAllowed":false,"passwordGated":false,"respondentMode":"anonymous"}'::jsonb,
  theme_overrides jsonb not null default '{}'::jsonb,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- Auto-update updated_at
create or replace function touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

create trigger surveys_updated_at
  before update on surveys
  for each row execute procedure touch_updated_at();

-- ── Row-Level Security ───────────────────────────────────────
alter table surveys enable row level security;

-- Owners can do everything with their surveys
create policy "owner full access"
  on surveys for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Anyone can read published surveys (needed for the survey runner)
create policy "public read published"
  on surveys for select
  using (status = 'published');

-- ── Indexes ──────────────────────────────────────────────────
create index surveys_user_id_idx on surveys (user_id);
create index surveys_slug_idx on surveys (slug) where slug is not null;
create index surveys_status_idx on surveys (status);
