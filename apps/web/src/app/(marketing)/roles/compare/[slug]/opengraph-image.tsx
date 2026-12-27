import { ImageResponse } from "next/og";
import { comparisonBySlug } from "@/content/roles";
import { getSiteUrl } from "@/lib/env";

/**
 * Per-comparison social preview card: same tokens as every other Jintu OG
 * image, slightly smaller headline (46px) because comparison titles name
 * 3–5 job titles and must never clip on LinkedIn or WhatsApp.
 */
export const alt = "Side-by-side career role comparison on Jintu.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const comparison = comparisonBySlug(slug);

  const title = comparison?.title ?? "Compare roles";
  const facts = comparison
    ? `${comparison.rows.length} roles compared · plain English · free`
    : "Side-by-side career clarity · free";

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
            Compare roles
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 46,
              fontWeight: 500,
              lineHeight: 1.2,
              letterSpacing: "-0.02em",
              color: "#231f20",
              maxWidth: 1040,
            }}
          >
            {title}
          </div>
          <div style={{ display: "flex", fontSize: 26, lineHeight: 1.4, color: "#585556" }}>
            {facts}
          </div>
        </div>
        <div style={{ display: "flex", height: 8, background: "#43b4c8" }} />
      </div>
    ),
    { ...size },
  );
}
