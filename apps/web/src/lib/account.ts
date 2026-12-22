import "server-only";
import { OPTIONAL_PURPOSES } from "@jintu/contracts";
import { latestConsents } from "@/lib/consent-events";
import { describeSupabaseError } from "@/lib/supabase/errors";
import { retryRead } from "@/lib/supabase/retry";
import { createClient } from "@/lib/supabase/server";

/**
 * Everything the account half of /profile reads.
 *
 * The record half — stats, the contribution grid, roadmaps — is session P2
 * and deliberately absent. What is here instead is `hasRecord`, the one bit
 * the settings page needs to decide between "your record" and the quiet card
 * that replaces it, so a new account never renders a wall of zeros.
 */

/** One purpose's current state, per the append-only consent_events log. */
export type ConsentRow = {
  purpose: string;
  granted: boolean;
  /** When the latest *grant* happened — null when not currently granted. */
  at: string | null;
};

export type AccountData = {
  userId: string;
  email: string;
  fullName: string | null;
  displayName: string | null;
  initials: string;
  timezone: string;
  reminders: { dailyEnabled: boolean; dailyAt: string; streakWarning: boolean };
  publicProfile: { handle: string | null; isPublic: boolean };
  suggestedHandle: string;
  consents: ConsentRow[];
  /** When a password was last saved — null means email-code-only. */
  passwordSetAt: string | null;
  /** Phase 4 Part B — null until chosen; IdentityMark applies the default. */
  avatarAnimal: string | null;
  avatarColor: string | null;
  /** False for an account that has not finished a day — no zeros are drawn. */
  hasRecord: boolean;
  /** Counts for the delete page's "this removes" list. */
  counts: { days: number; saved: number; notes: number };
};

/** "Priya Raghavan" → "PR". Falls back to the email's first letter. */
function initialsFrom(name: string | null, email: string): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0]![0]! + parts.at(-1)![0]!).toUpperCase();
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return (email[0] ?? "?").toUpperCase();
}

/** A first guess at a handle, from the name or the email local part. */
function suggestHandle(name: string | null, email: string): string {
  const base = (name ?? email.split("@")[0] ?? "learner")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const trimmed = base.slice(0, 30);
  return trimmed.length >= 3 ? trimmed : `${trimmed}-jintu`.slice(0, 30);
}

export async function getAccount(): Promise<AccountData | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [profileRes, remindersRes, publicRes, consentState, daysRes, savedRes] = await Promise.all([
    retryRead(() =>
      supabase
        .from("profiles")
        .select("full_name, display_name, timezone, password_set_at, avatar_animal, avatar_color")
        .eq("id", user.id)
        .maybeSingle(),
    ),
    retryRead(() => supabase.from("reminder_prefs").select("*").eq("user_id", user.id).maybeSingle()),
    retryRead(() => supabase.from("public_profiles").select("handle, is_public").eq("user_id", user.id).maybeSingle()),
    latestConsents(supabase, user.id),
    retryRead(() => supabase.from("activity_days").select("done_on", { count: "exact", head: true }).eq("user_id", user.id)),
    retryRead(() =>
      supabase.from("saved_resources").select("resource_id", { count: "exact", head: true }).eq("user_id", user.id),
    ),
  ]);

  if (profileRes.error) throw describeSupabaseError("reading your profile", profileRes.error);
  if (!profileRes.data) return null; // authenticated but never onboarded

  for (const [what, res] of [
    ["your reminders", remindersRes],
    ["your public profile", publicRes],
    ["your activity", daysRes],
    ["your saved links", savedRes],
  ] as const) {
    if (res.error) throw describeSupabaseError(`reading ${what}`, res.error);
  }

  const email = user.email ?? "";
  const fullName = profileRes.data.full_name ?? null;
  const displayName = profileRes.data.display_name ?? null;

  // core_service never appears in consent_events with granted = false (the
  // CHECK constraint forbids it) — absent entirely only means it predates
  // this log and lives solely in the older consents table (onboarding's own
  // row), which still exists and is still true. Treat "never logged" for
  // core_service as granted; for everything else, absent means not agreed.
  const consents: ConsentRow[] = ["core_service", ...OPTIONAL_PURPOSES].map((p) => {
    const state = consentState[p];
    if (state) return { purpose: p, granted: state.granted, at: state.at };
    return { purpose: p, granted: p === "core_service", at: null };
  });

  return {
    userId: user.id,
    email,
    fullName,
    displayName,
    initials: initialsFrom(displayName ?? fullName, email),
    timezone: profileRes.data.timezone ?? "UTC",
    reminders: {
      dailyEnabled: remindersRes.data?.daily_enabled ?? false,
      // The column is `time`, which comes back as "20:30:00".
      dailyAt: String(remindersRes.data?.daily_at ?? "20:30").slice(0, 5),
      streakWarning: remindersRes.data?.streak_warning ?? false,
    },
    publicProfile: {
      handle: publicRes.data?.handle ?? null,
      isPublic: publicRes.data?.is_public ?? false,
    },
    suggestedHandle: suggestHandle(displayName ?? fullName, email),
    consents,
    passwordSetAt: profileRes.data.password_set_at ?? null,
    avatarAnimal: profileRes.data.avatar_animal ?? null,
    avatarColor: profileRes.data.avatar_color ?? null,
    hasRecord: (daysRes.count ?? 0) > 0,
    counts: {
      days: daysRes.count ?? 0,
      saved: savedRes.count ?? 0,
      // Notes do not exist yet; the delete page must not claim otherwise.
      notes: 0,
    },
  };
}
