-- ─────────────────────────────────────────────────────────────────────────────
-- 0040 — Jintu Plus subscriptions.
--
-- Razorpay is the record of money. This table holds only what the app needs
-- to answer two questions: does this person have Plus today, and which
-- Razorpay subscription do they cancel. No card, UPI or bank detail is here,
-- and none ever should be.
--
-- Only the server writes it, after asking Razorpay (apps/web/src/lib/plus).
--
-- `mode` keeps test payments apart from real ones. A subscription bought with
-- a test card must never count once real payments open.
-- ─────────────────────────────────────────────────────────────────────────────

create table public.plus_subscriptions (
  -- Razorpay's own id, sub_….
  id            text primary key check (id ~ '^sub_[A-Za-z0-9]+$'),
  user_id       uuid not null references public.profiles (id) on delete cascade,
  mode          text not null check (mode in ('test', 'live')),
  plan          text not null check (plan in ('monthly', 'yearly')),
  -- Started with the first-month price. Offered once per person.
  first_month   boolean not null default false,
  -- Razorpay's status, as last fetched.
  status        text not null check (status in (
                  'created', 'authenticated', 'active', 'pending', 'halted',
                  'paused', 'cancelled', 'completed', 'expired')),
  -- Paid for up to here. Null until the first payment.
  paid_until    timestamptz,
  -- The person cancelled; it stops when the paid time ends.
  ending        boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

comment on table public.plus_subscriptions is
  'Jintu Plus. Written only by the server from what Razorpay reports; the person can read their own. Holds no payment details.';

create index plus_subscriptions_user_idx on public.plus_subscriptions (user_id, mode, created_at desc);

-- One open subscription per person, whatever two browser tabs do at once.
create unique index plus_subscriptions_one_open
  on public.plus_subscriptions (user_id, mode)
  where status in ('created', 'authenticated', 'active', 'pending', 'halted', 'paused');

alter table public.plus_subscriptions enable row level security;

create policy "users read their own subscription"
  on public.plus_subscriptions for select
  to authenticated
  using (user_id = (select auth.uid()));

-- No write policy and no write grant: a browser cannot give itself Plus.
revoke all on public.plus_subscriptions from anon, authenticated;
grant select on public.plus_subscriptions to authenticated;
grant all on public.plus_subscriptions to service_role;
