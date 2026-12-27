-- ─────────────────────────────────────────────────────────────────────────────
-- 0039 — final tests and Jintu Academy course certificates.
--
-- A playable course ends in a test. Pass it and Jintu Academy issues a course
-- certificate. Two tables, and one rule that matters: only the server writes
-- to either. The browser never sends a score, it sends which options were
-- tapped, and the server marks them (apps/web/src/lib/play/course-test.ts).
--
-- `course` is text, not a foreign key to roadmaps: a playable course ships
-- with the app and can exist before, or without, a roadmap row.
--
-- Separate from points on purpose. Points are momentum and never count
-- towards a certificate; a certificate never pays points.
-- ─────────────────────────────────────────────────────────────────────────────

create table public.course_attempts (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references public.profiles (id) on delete cascade,
  course         text not null check (course ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  -- Which questions were dealt and the order each one's options were shown
  -- in: [{"id": "upi-1a", "order": [2, 0, 1]}, ...]. Ids only, no answers.
  questions      jsonb not null check (jsonb_typeof(questions) = 'array'),
  started_at     timestamptz not null default now(),
  submitted_at   timestamptz,
  score          smallint,
  out_of         smallint not null check (out_of > 0),
  passed         boolean,
  weakest_lesson smallint,
  constraint course_attempts_marked_together check (
    (submitted_at is null and score is null and passed is null)
    or (submitted_at is not null and score is not null and passed is not null)
  ),
  constraint course_attempts_score_in_range check (score between 0 and out_of),
  -- Lets a certificate point at a PASSED attempt by the SAME person on the
  -- SAME course, enforced by the foreign key below rather than by hope.
  unique (id, user_id, course, passed)
);

comment on table public.course_attempts is
  'One sitting of a course''s final test. Written only by the server; the person can read their own.';

create index course_attempts_user_idx on public.course_attempts (user_id, course, started_at desc);

create table public.course_certificates (
  id          uuid primary key default gen_random_uuid(),
  -- The public address of the certificate: /certificate/<code>. Random, so it
  -- cannot be guessed; the person decides who gets the link.
  code        text not null unique check (code ~ '^[a-z2-7]{16}$'),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  course      text not null,
  attempt_id  uuid not null unique,
  passed      boolean not null default true check (passed),
  -- The name as the person typed it for this certificate.
  name        text not null check (char_length(name) between 2 and 60),
  score       smallint not null,
  out_of      smallint not null,
  issued_at   timestamptz not null default now(),
  unique (user_id, course),
  foreign key (attempt_id, user_id, course, passed)
    references public.course_attempts (id, user_id, course, passed) on delete cascade
);

comment on table public.course_certificates is
  'Jintu Academy course certificates. One per person per course, only ever for a passed attempt. Not a government or university qualification.';

alter table public.course_attempts enable row level security;
alter table public.course_certificates enable row level security;

create policy "users read their own attempts"
  on public.course_attempts for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "users read their own certificates"
  on public.course_certificates for select
  to authenticated
  using (user_id = (select auth.uid()));

-- No insert, update or delete policy on either, and no grant for one: a
-- browser cannot record a pass or issue itself a certificate. The public
-- check page reads one certificate by its code on the server, so anon has no
-- access here and nobody can list who holds one.
revoke all on public.course_attempts, public.course_certificates from anon, authenticated;
grant select on public.course_attempts, public.course_certificates to authenticated;
grant all on public.course_attempts, public.course_certificates to service_role;
