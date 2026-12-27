import { ImageResponse } from "next/og";
import { roleBySlug } from "@/content/roles";
import { getSiteUrl } from "@/lib/env";

/**
 * Per-role social preview card: matches learn/[slug]/opengraph-image.tsx
 * tokens exactly — brand-700 #17758a for the host text, ink-900 #231f20
 * for headline, ink-500 #706d6e kicker, ink-600 #585556 summary, and
 * brand-500 #43b4c8 solely as the decorative bottom bar.
 */
export const alt = "A Jintu role guide: what the job actually is, and what it is not.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const role = roleBySlug(slug);

  const title = role?.title ?? "Role guide";
  const standfirst = role?.standfirst ?? "What the job actually is, what it is not, and where to start.";
  const summary = standfirst.length > 150 ? `${standfirst.slice(0, 147)}...` : standfirst;

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          padding: 72,
          background: "#FFFFFF",
        }}
      >
        <div style={{ display: "flex", fontSize: 26, fontWeight: 500, color: "#17758a" }}>
          {getSiteUrl().host}
        </div>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 24,
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 22,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#706d6e",
            }}
          >
            Role guide
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 58,
              fontWeight: 500,
              lineHeight: 1.15,
              letterSpacing: "-0.02em",
              color: "#231f20",
              maxWidth: 1020,
            }}
          >
            {title}
          </div>
          <div style={{ display: "flex", fontSize: 26, lineHeight: 1.45, color: "#585556", maxWidth: 1000 }}>
            {summary}
          </div>
        </div>
        <div style={{ display: "flex", height: 8, background: "#43b4c8" }} />
      </div>
    ),
    { ...size },
  );
}
