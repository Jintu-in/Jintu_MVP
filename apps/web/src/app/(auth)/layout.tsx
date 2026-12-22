import { ConditionalChrome } from "@/components/site/conditional-chrome";
import { getViewer, initialsFor } from "@/lib/session";

/**
 * The signed-in surfaces: dashboard redirect, profile, settings, review,
 * onboarding, join.
 *
 * Pages that own their own AppShell (/profile, /profile/saved) or run as
 * focused chromeless flows (/review, /profile/avatar, /onboarding/goal,
 * /onboarding/need) skip SiteNav + SiteFooter via ConditionalChrome so they
 * never render duplicate navigation bars or stacked footers.
 */
export const dynamic = "force-dynamic";

export default async function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const viewer = await getViewer().catch(() => null);

  return (
    <ConditionalChrome
      signedIn={Boolean(viewer?.hasProfile)}
      initials={viewer ? initialsFor(viewer) : null}
      displayName={viewer?.fullName ?? viewer?.email ?? null}
    >
      {children}
    </ConditionalChrome>
  );
}
