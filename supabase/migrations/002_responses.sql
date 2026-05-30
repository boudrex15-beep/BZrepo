-- ============================================================
-- Blue Zinc: Responses Schema
-- Run this in the Supabase SQL Editor after 001_initial_schema.sql
-- ============================================================

-- ── responses ────────────────────────────────────────────────
-- One row per survey attempt (each time someone starts a survey)
create table responses (
  id               uuid primary key default gen_random_uuid(),
  survey_id        uuid references surveys(id) on delete cascade not null,
  respondent_id    text not null,          -- anonymous token OR user id
  respondent_email text,                   -- optional, if survey requests it
  user_id          uuid references auth.users(id) on delete set null,
  started_at       timestamptz not null default now(),
  completed_at     timestamptz,
  time_taken_ms    int,
  status           text not null default 'in_progress'
                     check (status in ('in_progress', 'completed', 'abandoned'))
);

-- ── response_answers ─────────────────────────────────────────
-- One row per scene answer per attempt
create table response_answers (
  id           uuid primary key default gen_random_uuid(),
  response_id  uuid references responses(id) on delete cascade not null,
  survey_id    uuid not null,              -- denormalized for easier queries
  scene_id     text not null,
  scene_type   text not null,
  value        jsonb,                      -- flexible: "A", [1,3], 7, "free text"
  answered_at  timestamptz not null default now()
);

-- ── Row-Level Security ───────────────────────────────────────
alter table responses enable row level security;
alter table response_answers enable row level security;

-- Anyone (including anonymous) can insert a response
create policy "anyone can start a response"
  on responses for insert
  with check (true);

-- Anyone can update their own response (to mark complete)
create policy "respondent can update own response"
  on responses for update
  using (respondent_id = current_setting('app.respondent_id', true));

-- Survey owner can read all responses for their surveys
create policy "owner can read responses"
  on responses for select
  using (
    survey_id in (
      select id from surveys where user_id = auth.uid()
    )
  );

-- Anyone can insert answers
create policy "anyone can insert answers"
  on response_answers for insert
  with check (true);

-- Survey owner can read all answers for their surveys
create policy "owner can read answers"
  on response_answers for select
  using (
    survey_id in (
      select id from surveys where user_id = auth.uid()
    )
  );

-- ── Indexes ──────────────────────────────────────────────────
create index responses_survey_id_idx on responses (survey_id);
create index responses_respondent_id_idx on responses (respondent_id);
create index response_answers_response_id_idx on response_answers (response_id);
create index response_answers_survey_id_idx on response_answers (survey_id);
create index response_answers_scene_id_idx on response_answers (scene_id);
