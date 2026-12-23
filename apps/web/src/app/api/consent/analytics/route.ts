import { NextResponse } from "next/server";
import { latestConsents } from "@/lib/consent-events";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { consented: false },
        { headers: { "cache-control": "private, no-store, max-age=0" } },
      );
    }

    let consented = false;
    try {
      const state = await latestConsents(supabase, user.id);
      if (state.analytics) {
        consented = state.analytics.granted;
      } else {
        const { data } = await supabase
          .from("consents")
          .select("purpose")
          .eq("user_id", user.id)
          .eq("purpose", "analytics")
          .is("withdrawn_at", null)
          .limit(1);
        consented = Boolean(data && data.length > 0);
      }
    } catch {
      consented = false;
    }

    return NextResponse.json(
      { consented },
      { headers: { "cache-control": "private, no-store, max-age=0" } },
    );
  } catch {
    return NextResponse.json(
      { consented: false },
      { headers: { "cache-control": "private, no-store, max-age=0" } },
    );
  }
}
