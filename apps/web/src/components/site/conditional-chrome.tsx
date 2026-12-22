"use client";

import { usePathname } from "next/navigation";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteNav } from "@/components/site/site-nav";

const CHROMELESS_PATHS = new Set([
  "/profile",
  "/profile/saved",
  "/profile/avatar",
  "/review",
  "/onboarding/goal",
  "/onboarding/need",
]);

export function ConditionalChrome({
  signedIn,
  initials,
  displayName,
  children,
}: {
  signedIn: boolean;
  initials: string | null;
  displayName: string | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  if (CHROMELESS_PATHS.has(pathname)) {
    return <div className="flex min-h-dvh flex-col bg-ink-50">{children}</div>;
  }

  return (
    <div className="flex min-h-dvh flex-col bg-ink-50">
      <SiteNav signedIn={signedIn} initials={initials} displayName={displayName} />
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </div>
  );
}
