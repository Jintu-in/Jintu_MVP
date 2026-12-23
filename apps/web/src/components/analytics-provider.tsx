"use client";

import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { Analytics } from "@jintu/analytics";
import { createBrowserAnalytics } from "@/lib/analytics";

const AnalyticsContext = createContext<Analytics | null>(null);

/**
 * Holds the analytics instance and feeds it the user's analytics consent.
 *
 * Defaults to false on the server (so static rendering stays possible and no
 * tracker loads before consent is verified), then asks /api/consent/analytics
 * once on mount. Fails closed on error or signed-out visits.
 */
export function AnalyticsProvider({
  consented = false,
  children,
}: {
  consented?: boolean;
  children: React.ReactNode;
}) {
  const analytics = useMemo(() => createBrowserAnalytics(), []);
  const [activeConsent, setActiveConsent] = useState(consented);

  useEffect(() => {
    setActiveConsent(consented);
  }, [consented]);

  useEffect(() => {
    if (consented) return;
    let cancelled = false;
    fetch("/api/consent/analytics", { credentials: "same-origin" })
      .then((res) => (res.ok ? res.json() : { consented: false }))
      .then((data: { consented?: boolean }) => {
        if (!cancelled && data.consented === true) setActiveConsent(true);
      })
      .catch(() => {
        // Fail closed — never enable analytics when consent state is unknown.
      });
    return () => {
      cancelled = true;
    };
  }, [consented]);

  useEffect(() => {
    analytics.setConsent(activeConsent);
  }, [analytics, activeConsent]);

  return (
    <AnalyticsContext.Provider value={analytics}>
      {children}
      {activeConsent ? <VercelAnalytics /> : null}
    </AnalyticsContext.Provider>
  );
}

/**
 * Safe to call anywhere. Outside the provider it returns null and callers
 * no-op — telemetry must never be the reason a page crashes.
 */
export function useAnalytics() {
  return useContext(AnalyticsContext);
}
