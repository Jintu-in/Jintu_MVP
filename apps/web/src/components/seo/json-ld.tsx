/**
 * XSS-safe JSON-LD structured data helper for server-rendered pages.
 *
 * Only pass trusted, structured objects built on the server. Replacing `<`
 * with `\u003c` guarantees serialized prose can never break out of the
 * `<script>` tag even if future content includes `</script>`.
 */
export function JsonLd({
  data,
}: {
  data: Record<string, unknown> | Record<string, unknown>[];
}) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
