/**
 * A visitor's yes or no to Google Analytics, and the tag it switches on.
 *
 * Separate from the account's "Product analytics" consent on purpose: most
 * visitors have no account to hang a consent row on, and an earlier yes to
 * that purpose was given under a notice that did not name Google. The answer
 * stays on the device, with the notice version it was given under.
 */
const KEY = "jintu.visit-counting";
const GTM_SRC = "https://www.googletagmanager.com/gtm.js?id=GTM-K8L7PQ2L";
const GTM_INLINE = `
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
`;

export type VisitAnswer = "yes" | "no" | null;

export function readAnswer(): VisitAnswer {
  try {
    const answer = JSON.parse(localStorage.getItem(KEY) ?? "null")?.answer;
    return answer === "yes" || answer === "no" ? answer : null;
  } catch {
    return null;
  }
}

/** False when the device refuses to store it, so nothing loads unrecorded. */
export function saveAnswer(answer: "yes" | "no", notice: string): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify({ answer, notice, at: new Date().toISOString() }));
    return true;
  } catch {
    return false;
  }
}

/** Google's snippet as issued, added to the head once and only after a yes. */
export function loadGoogleTag() {
  if (document.querySelector(`script[src="${GTM_SRC}"]`)) return;
  const tag = document.createElement("script");
  tag.async = true;
  tag.src = GTM_SRC;
  const inline = document.createElement("script");
  inline.textContent = GTM_INLINE;
  document.head.append(tag, inline);
}

/** Analytics sets its cookies on the widest domain it can, so try each one. */
export function clearGoogleCookies() {
  const parts = location.hostname.split(".");
  const domains = parts.map((_, i) => `; domain=${parts.slice(i).join(".")}`);
  for (const cookie of document.cookie.split("; ")) {
    const name = cookie.split("=")[0] ?? "";
    if (!/^_ga(_|$)/.test(name)) continue;
    for (const domain of ["", ...domains]) {
      document.cookie = `${name}=; path=/; max-age=0${domain}`;
    }
  }
}
