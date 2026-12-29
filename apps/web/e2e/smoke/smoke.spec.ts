import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/**
 * The anonymous, database-independent smoke suite — journey 1 of
 * BUILD-PLAN.md §4's critical list ("Visitor: home → find a roadmap → read
 * lesson 1 without an account"), as far as it can go without a published
 * roadmap seeded. These pages are all static or safely render with an empty
 * catalogue, so this suite needs nothing running except the app itself —
 * no `supabase start`, no fixture, no auth state. See e2e/auth/ for the
 * journeys that do.
 *
 * `BUILD-PLAN.md §5`'s definition of done requires axe clean, keyboard
 * usable, focus visible on every page — that check lives here, once, as a
 * helper, rather than copy-pasted per test.
 */
const assertNoSeriousA11yViolations = async (page: Page) => {
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);
};

/** Collects console errors during a page load, for the "no console errors"
 *  half of the done-definition — a page that merely renders can still be
 *  throwing in the background on every paint. */
const collectConsoleErrors = (page: Page) => {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
};

// The visits Google's tag reports are answered locally, because a test run
// must not show up in the real Analytics numbers.
test.beforeEach(async ({ context }) => {
  await context.route(/^https:\/\/[^/]*\.google(-analytics)?\.com\/(.*\/)?collect/, (route) =>
    route.fulfill({ status: 204 }),
  );
});

/**
 * Every page gets ONE real heading assertion: non-empty, not just
 * whitespace. Deliberately not matching specific words — the marketing
 * copy on these pages is not this suite's concern, and a test asserting
 * `/roadmap/i` on /learn's actual heading ("Pick a subject. Follow it to
 * the end.") breaks on every copy edit for a fact the test never needed.
 * What it DOES need — a real, non-empty heading exists, loads without
 * erroring, and is accessible — is checked regardless of wording.
 */
// /join's entry step only — a plain page load triggers no Supabase action
// (checkEmail/requestOtp need a submitted email), so it's safe here. The
// other steps (code/password/create/forgot) need a real test account and
// belong in the auth-fixture suite (e2e/auth, not yet built — see
// playwright.auth.config.ts's own deferred status), not this one.
const PUBLIC_PAGES = ["/", "/jobs", "/play/upi-safety", "/play/upi-safety/1", "/play/upi-safety/test", "/play/excel-at-work", "/learn", "/roles", "/pricing", "/contact", "/privacy", "/terms", "/refunds", "/join"];

for (const path of PUBLIC_PAGES) {
  test(`${path} loads, has a heading, no console errors, axe clean`, async ({ page }) => {
    const errors = collectConsoleErrors(page);
    const response = await page.goto(path);
    expect(response?.ok()).toBeTruthy();
    const heading = await page.locator("h1, h2").first().textContent();
    expect(heading?.trim().length ?? 0).toBeGreaterThan(0);
    expect(errors, errors.join("\n")).toEqual([]);
    await assertNoSeriousA11yViolations(page);
  });
}

test("a nonexistent route renders the 404 page, not a server error", async ({ page }) => {
  const response = await page.goto("/this-page-does-not-exist-e2e-probe");
  expect(response?.status()).toBe(404);
  await assertNoSeriousA11yViolations(page);
});

test("the first question on / is made of real links — works with JavaScript off", async ({ browser }) => {
  // The hero asks a question and shows the answer in place. Without
  // JavaScript that cannot happen, so both answers are plain links to the
  // lesson that explains them. This proves they stay links.
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  const answer = page.getByRole("link", { name: "No", exact: true });
  await expect(answer).toBeVisible();
  await answer.click();
  await expect(page).toHaveURL(/\/play\/upi-safety\/1$/);
  await context.close();
});

test("the job page's primary action is a real link too", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/jobs");
  const cta = page.getByRole("link", { name: "Find my roadmap" }).first();
  await expect(cta).toHaveAttribute("href", "/learn");
  await cta.click();
  await expect(page).toHaveURL(/\/learn$/);
  await context.close();
});

test("no screen of a playable course scrolls sideways, and the test asks for a sign-in", async ({ page }) => {
  for (const path of ["/", "/play/upi-safety", "/play/upi-safety/1", "/play/spoken-english"]) {
    await page.goto(path);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(over, path).toBeLessThanOrEqual(0);
  }
  await page.goto("/play/upi-safety/test");
  await expect(page.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", /\/join\?next=%2Fplay/);
});

test("keyboard: Tab from the top of / reaches a real, visibly-focused link before anything else", async ({
  page,
}) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const focused = page.locator(":focus");
  await expect(focused).toBeVisible();
  // A link or button, not a div with a click handler — the redesign's
  // accessibility bar (BUILD-PLAN.md §5) is "real <button>, <a>, <label>",
  // and the first Tab stop is the cheapest place to catch a div-button.
  const tag = await focused.evaluate((el) => el.tagName.toLowerCase());
  expect(["a", "button", "input"]).toContain(tag);
});

test("Google's tag waits for a yes, and turning it off removes it", async ({ page, context }) => {
  const google: string[] = [];
  page.on("request", (r) => {
    if (/googletagmanager|google-analytics/.test(r.url())) google.push(r.url());
  });
  const bar = page.getByRole("region", { name: "Visit counting" });
  const tag = page.locator('head script[src*="gtm.js?id=GTM-"]');

  await page.goto("/");
  await expect(bar).toBeVisible();
  await bar.getByRole("button", { name: "No" }).click();
  await page.goto("/learn");
  await expect(page.locator("h1").first()).toBeVisible();
  await expect(bar).toHaveCount(0);
  expect(google).toEqual([]);

  await page.goto("/privacy");
  await page.getByRole("button", { name: "Turn on" }).click();
  await expect(page.getByText("Google Analytics is on")).toBeVisible();
  await expect(tag).toHaveCount(1);
  await expect.poll(async () => (await context.cookies()).some((c) => c.name.startsWith("_ga"))).toBe(true);

  await page.getByRole("button", { name: "Turn off" }).click();
  await expect(page.getByText("Google Analytics is off")).toBeVisible();
  await expect(tag).toHaveCount(0);
  expect((await context.cookies()).filter((c) => c.name.startsWith("_ga"))).toEqual([]);
});
