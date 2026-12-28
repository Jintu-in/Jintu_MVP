-- ─────────────────────────────────────────────────────────────────────────────
-- 0038 — a seventh category: everyday.
--
-- 0022 closed the set at six and said widening it is a deliberate act. This
-- is that act. Jintu is opening to adults who are not here for a job, and
-- paying safely by phone or speaking English to a neighbour is none of the
-- six: not a profession, and not a prerequisite for one, so "foundations"
-- would be a label a reader can see is wrong.
--
--   everyday      using UPI safely, spoken English — skills for daily life
--
-- Nothing moves. No row changes, so the new CHECK validates against a table
-- that already complies and the drop/add order of 0022 has no trap in it.
--
-- lib/catalogue-filters.ts and scripts/import-roadmap.mjs list the same
-- seven. APPLY THIS BEFORE pasting IMPORT-upi-safety.sql or
-- IMPORT-spoken-english.sql; both are rejected by the old constraint.
--
-- Re-runnable.
-- ─────────────────────────────────────────────────────────────────────────────

alter table public.roadmaps drop constraint if exists roadmaps_category_is_known;

alter table public.roadmaps
  add constraint roadmaps_category_is_known
  check (category in ('data', 'software', 'business', 'health', 'judgement', 'everyday', 'foundations'));

comment on column public.roadmaps.category is
  'Navigation facet: one of seven. subject_tags is description and may grow freely; this may not. Widening it is a migration and a deliberate act — see 0022 and 0038.';
