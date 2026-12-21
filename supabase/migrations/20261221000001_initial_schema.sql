-- Skema awal E-Modul Kesetimbangan Kimia + Tanya CHEM
-- Sumber: SPEC_emodul_kesetimbangan.md Bagian 7 & 10
-- Semua tabel memakai Row Level Security (RLS).

create extension if not exists pgcrypto;

-- 1. Tabel kelas
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null unique,
  school_year text not null,
  created_at timestamptz not null default now()
);

-- 2. Tabel profil pengguna (terhubung ke auth.users)
create table if not exists public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('siswa', 'admin', 'validator')),
  code text not null,
  class_id uuid references public.classes (id) on delete set null,
  expert_type text check (expert_type in ('materi', 'media')),
  created_at timestamptz not null default now(),
  constraint users_role_expert_check check (
    (role = 'validator' and expert_type in ('materi', 'media'))
    or (role <> 'validator' and expert_type is null)
  ),
  constraint users_siswa_class_check check (
    (role = 'siswa' and class_id is not null)
    or (role <> 'siswa')
  )
);

create unique index if not exists users_siswa_class_code_uidx
  on public.users (class_id, lower(code))
  where role = 'siswa';

create unique index if not exists users_non_siswa_role_code_uidx
  on public.users (role, lower(code))
  where role in ('admin', 'validator');

-- 3. Tabel progres belajar siswa
create table if not exists public.progress (
  user_id uuid not null references public.users (id) on delete cascade,
  item_slug text not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, item_slug)
);

-- 4. Bank soal (key hanya di server, tidak pernah terekspos ke klien)
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  bank text not null check (bank in ('tryout', 'kuis', 'latihan', 'evaluasi')),
  number integer not null check (number > 0),
  indicator text not null,
  level text not null,
  stem text not null,
  options jsonb not null default '[]'::jsonb,
  key text not null,
  explanation text,
  created_at timestamptz not null default now(),
  unique (bank, number)
);

-- 5. Set tes penelitian (tryout / pretest / posttest)
create table if not exists public.test_sets (
  id uuid primary key default gen_random_uuid(),
  type text not null unique check (type in ('tryout', 'pretest', 'posttest')),
  question_ids uuid[] not null default '{}',
  is_open boolean not null default false,
  duration_min integer check (duration_min is null or duration_min > 0),
  created_at timestamptz not null default now()
);

-- 6. Percobaan tes (unik per siswa dan set tes -> satu kali kirim)
create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  test_set_id uuid not null references public.test_sets (id) on delete cascade,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  score numeric(5, 2),
  unique (user_id, test_set_id)
);

-- 7. Jawaban tes per butir
create table if not exists public.answers (
  attempt_id uuid not null references public.attempts (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  choice text,
  is_correct boolean,
  updated_at timestamptz not null default now(),
  primary key (attempt_id, question_id)
);

-- 8. Jawaban LKPD
create table if not exists public.lkpd_answers (
  user_id uuid not null references public.users (id) on delete cascade,
  lkpd_no smallint not null check (lkpd_no between 1 and 3),
  group_name text not null default '',
  members text not null default '',
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, lkpd_no)
);

-- 9. Refleksi siswa
create table if not exists public.reflections (
  user_id uuid primary key references public.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 10. Respons angket siswa (18 butir, skala 1..4)
create table if not exists public.survey_responses (
  user_id uuid not null references public.users (id) on delete cascade,
  item_no smallint not null check (item_no between 1 and 18),
  score smallint not null check (score between 1 and 4),
  updated_at timestamptz not null default now(),
  primary key (user_id, item_no)
);

-- 11. Komentar isian angket siswa
create table if not exists public.survey_comments (
  user_id uuid primary key references public.users (id) on delete cascade,
  helpful text not null default '',
  difficulty text not null default '',
  suggestion text not null default '',
  updated_at timestamptz not null default now()
);

-- 12. Skor validasi ahli materi / media
create table if not exists public.validations (
  validator_id uuid not null references public.users (id) on delete cascade,
  type text not null check (type in ('materi', 'media')),
  item_no smallint not null check (item_no between 1 and 27),
  score smallint not null check (score between 1 and 4),
  updated_at timestamptz not null default now(),
  primary key (validator_id, type, item_no)
);

-- 13. Ringkasan dan kesimpulan validator
create table if not exists public.validation_summaries (
  validator_id uuid primary key references public.users (id) on delete cascade,
  validator_name text not null default '',
  validator_nip text not null default '',
  validated_at date,
  comment text not null default '',
  verdict text not null check (verdict in ('tanpa_revisi', 'revisi', 'belum_layak')),
  updated_at timestamptz not null default now()
);

-- 14. Log Tanya CHEM (khusus mode embedded jika suatu saat disetujui)
create table if not exists public.ai_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  page_slug text not null,
  question text not null,
  answer text not null,
  reported boolean not null default false,
  created_at timestamptz not null default now()
);

-- Fungsi helper peran (SECURITY DEFINER untuk mencegah rekursi RLS)
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.users where id = auth.uid();
$$;

revoke all on function public.current_user_role() from public;
grant execute on function public.current_user_role() to authenticated;

-- Aktifkan RLS di semua tabel
alter table public.classes enable row level security;
alter table public.users enable row level security;
alter table public.progress enable row level security;
alter table public.questions enable row level security;
alter table public.test_sets enable row level security;
alter table public.attempts enable row level security;
alter table public.answers enable row level security;
alter table public.lkpd_answers enable row level security;
alter table public.reflections enable row level security;
alter table public.survey_responses enable row level security;
alter table public.survey_comments enable row level security;
alter table public.validations enable row level security;
alter table public.validation_summaries enable row level security;
alter table public.ai_logs enable row level security;

-- Cabut akses langsung kolom sensitif questions.key untuk peran klien
revoke select (key) on public.questions from anon, authenticated;

-- View soal aman tanpa kunci jawaban (untuk dibaca pengguna terautentikasi)
create or replace view public.questions_public
with (security_invoker = false)
as
  select
    id,
    bank,
    number,
    indicator,
    level,
    stem,
    options
  from public.questions;

revoke all on public.questions_public from anon;
grant select on public.questions_public to authenticated;

-- ============================================================
-- POLICIES RLS
-- ============================================================

-- CLASSES
create policy "classes_admin_all"
  on public.classes
  for all
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "classes_own_select"
  on public.classes
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.users u
      where u.id = auth.uid()
        and u.class_id = classes.id
    )
  );

-- USERS
create policy "users_admin_all"
  on public.users
  for all
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "users_self_select"
  on public.users
  for select
  to authenticated
  using (id = auth.uid());

-- PROGRESS
create policy "progress_admin_all"
  on public.progress
  for all
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "progress_self_all"
  on public.progress
  for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- QUESTIONS (hanya admin yang boleh query tabel mentah; klien pakai server/view tanpa key)
create policy "questions_admin_all"
  on public.questions
  for all
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- TEST_SETS
create policy "test_sets_admin_all"
  on public.test_sets
  for all
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "test_sets_authenticated_select_open"
  on public.test_sets
  for select
  to authenticated
  using (is_open = true or public.current_user_role() = 'validator');

-- ATTEMPTS
create policy "attempts_admin_all"
  on public.attempts
  for all
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "attempts_self_select"
  on public.attempts
  for select
  to authenticated
  using (user_id = auth.uid());

create policy "attempts_self_insert"
  on public.attempts
  for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "attempts_self_update_unsubmitted"
  on public.attempts
  for update
  to authenticated
  using (user_id = auth.uid() and submitted_at is null)
  with check (user_id = auth.uid());

-- ANSWERS
create policy "answers_admin_all"
  on public.answers
  for all
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "answers_self_select"
  on public.answers
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.attempts a
      where a.id = answers.attempt_id
        and a.user_id = auth.uid()
    )
  );

create policy "answers_self_write_unsubmitted"
  on public.answers
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.attempts a
      where a.id = answers.attempt_id
        and a.user_id = auth.uid()
        and a.submitted_at is null
    )
  );

create policy "answers_self_update_unsubmitted"
  on public.answers
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.attempts a
      where a.id = answers.attempt_id
        and a.user_id = auth.uid()
        and a.submitted_at is null
    )
  )
  with check (
    exists (
      select 1
      from public.attempts a
      where a.id = answers.attempt_id
        and a.user_id = auth.uid()
        and a.submitted_at is null
    )
  );

-- LKPD_ANSWERS
create policy "lkpd_admin_all"
  on public.lkpd_answers
  for all
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "lkpd_self_all"
  on public.lkpd_answers
  for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- REFLECTIONS
create policy "reflections_admin_all"
  on public.reflections
  for all
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "reflections_self_all"
  on public.reflections
  for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- SURVEY_RESPONSES
create policy "survey_responses_admin_all"
  on public.survey_responses
  for all
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "survey_responses_self_all"
  on public.survey_responses
  for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- SURVEY_COMMENTS
create policy "survey_comments_admin_all"
  on public.survey_comments
  for all
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "survey_comments_self_all"
  on public.survey_comments
  for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- VALIDATIONS
create policy "validations_admin_all"
  on public.validations
  for all
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "validations_self_validator_all"
  on public.validations
  for all
  to authenticated
  using (validator_id = auth.uid() and public.current_user_role() = 'validator')
  with check (validator_id = auth.uid() and public.current_user_role() = 'validator');

-- VALIDATION_SUMMARIES
create policy "validation_summaries_admin_all"
  on public.validation_summaries
  for all
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "validation_summaries_self_validator_all"
  on public.validation_summaries
  for all
  to authenticated
  using (validator_id = auth.uid() and public.current_user_role() = 'validator')
  with check (validator_id = auth.uid() and public.current_user_role() = 'validator');

-- AI_LOGS
create policy "ai_logs_admin_all"
  on public.ai_logs
  for all
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "ai_logs_self_select_insert"
  on public.ai_logs
  for select
  to authenticated
  using (user_id = auth.uid());

create policy "ai_logs_self_insert"
  on public.ai_logs
  for insert
  to authenticated
  with check (user_id = auth.uid());
