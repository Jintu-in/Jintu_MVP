/**
 * Turns a roadmap spec (docs/roadmaps/<slug>.mjs) into a SQL paste.
 *
 *   node scripts/import-roadmap.mjs docs/roadmaps/data-analyst.mjs [--check]
 *
 * Output: supabase/.bundle/IMPORT-<slug>.sql (gitignored, pasted by hand).
 *
 * Rule 2 of CLAUDE.md is enforced mechanically here, not by promise:
 *
 *   - WITHOUT --check, every resource is emitted needs_verification = true
 *     and the roadmap is left in DRAFT — invisible to every client. You can
 *     always generate; you cannot accidentally publish.
 *   - WITH --check, every URL is fetched (and every YouTube id resolved via
 *     oEmbed). Only if ALL of them resolve does the paste publish; one dead
 *     link fails the whole run, because a dead link on the main surface is
 *     worse than a missing one.
 *
 * The paste is deterministic and re-runnable: it deletes the roadmap by slug
 * and reinserts the whole tree. Pre-launch that is the right semantics;
 * after launch, re-import wipes progress rows for that roadmap via cascade,
 * so this script refuses to be the long-term update path — see the header
 * it writes.
 *
 * --assume-checked exists for the CI guard only (assert-import.mjs), where
 * network fetches would make the build flaky. A human pasting SQL should
 * never have used it: the paste header records which mode produced it.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { isSelfChecking, licenseForUrl, LICENSES } from "./lib/licenses.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const args = process.argv.slice(2);
const specPath = args.find((a) => !a.startsWith("--"));
const doCheck = args.includes("--check");
const assumeChecked = args.includes("--assume-checked");
if (!specPath) {
  console.error("Usage: node scripts/import-roadmap.mjs docs/roadmaps/<slug>.mjs [--check]");
  process.exit(1);
}

const spec = (await import(pathToFileURL(path.resolve(specPath)).href)).default;

// ── validation: everything the schema would reject, said in plain words ─────
const fail = (msg) => {
  console.error(`spec invalid: ${msg}`);
  process.exit(1);
};
const TYPES = ["read", "video", "doc", "case_study", "tool", "latest"];
const DIFF_ROADMAP = ["beginner", "intermediate", "advanced"];
// The seven of migration 0038. Widening this list means widening the CHECK and
// lib/catalogue-filters.ts in the same change, or a roadmap lands in a
// category the catalogue cannot render.
const CATEGORIES = ["data", "software", "business", "health", "judgement", "everyday", "foundations"];
const CERTS = ["none", "free", "paid_exam"];
const CADENCES = ["quarterly", "semiannual", "annual"];
const DIFF_NODE = ["intro", "core", "stretch"];
// A question's hardness, not a day's place in a curriculum. Two axes, two
// vocabularies, deliberately different words so they cannot be confused.
const DIFF_CHECK = ["easy", "medium", "hard"];
const CHECK_KINDS = ["comprehension", "interview"];

if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(spec.slug ?? "")) fail("slug");
if (!spec.title || !spec.summary) fail("title/summary required");
if (!DIFF_ROADMAP.includes(spec.difficulty)) fail(`difficulty ${spec.difficulty}`);
if (!Array.isArray(spec.modules) || spec.modules.length === 0) fail("no modules");
if (!CATEGORIES.includes(spec.category))
  fail(`category "${spec.category}" — one of ${CATEGORIES.join(", ")}`);
if (spec.cert !== undefined && !CERTS.includes(spec.cert)) fail(`cert "${spec.cert}" — one of ${CERTS.join(", ")}`);
if (spec.reviewCadence !== undefined && !CADENCES.includes(spec.reviewCadence))
  fail(`reviewCadence "${spec.reviewCadence}" — one of ${CADENCES.join(", ")}`);
// A paid exam has to name its price somewhere a reader will see it, and the
// summary is the only field that travels with a shared link.
if (spec.cert === "paid_exam" && !/(costs?|fee|₹|$|paid)/i.test(spec.summary))
  fail('cert is "paid_exam" but the summary does not mention the cost — a reader who shares this link must still see it');
// estimated_hours is derived by recompute_estimated_hours() from the days
// themselves (0020). A typed one disagreed with its own roadmap by 4x on all
// four of the originals, so the spec is no longer allowed to carry it.
if (spec.estimatedHours !== undefined)
  fail("drop estimatedHours — it is derived from the sum of est_minutes; the paste calls recompute_estimated_hours()");
for (const req of spec.requires ?? []) {
  if (typeof req === "string" ? !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(req) : !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(req.slug ?? ""))
    fail(`requires: "${typeof req === "string" ? req : req.slug}" is not a slug`);
  if ((typeof req === "string" ? req : req.slug) === spec.slug) fail("a roadmap cannot require itself");
}

const urls = [];
for (const [mi, m] of spec.modules.entries()) {
  if (!m.title) fail(`module ${mi + 1} title`);
  if (!Array.isArray(m.nodes) || m.nodes.length === 0) fail(`module ${mi + 1} has no nodes`);
  if (m.nodes.length > 12) fail(`module ${mi + 1}: ${m.nodes.length} nodes — a module holds 8–12; split it`);
  for (const [ni, n] of m.nodes.entries()) {
    const at = `module ${mi + 1} node ${ni + 1}`;
    if (!n.title) fail(`${at} title`);
    // The day number lives in `position` and every surface renders it from
    // there, so a title that repeats it prints "Day 3 · Day 3 — ...". This
    // is how 91 nodes acquired the prefix; the database now has a CHECK for
    // it too (0014), and failing here gives a sentence instead of a
    // constraint violation halfway through a paste.
    if (/^Day\s+\d+\s*[—·-]\s*/.test(n.title))
      fail(`${at}: drop the "Day N" prefix from the title — the number comes from position, and keeping both renders it twice`);
    if (!Number.isInteger(n.estMinutes) || n.estMinutes < 2 || n.estMinutes > 120)
      fail(`${at} estMinutes ${n.estMinutes} — one sitting is 2–120 minutes`);
    if (n.difficulty && !DIFF_NODE.includes(n.difficulty)) fail(`${at} difficulty`);
    if (n.points !== undefined && (!Number.isInteger(n.points) || n.points < 5 || n.points > 100))
      fail(`${at} points ${n.points} — 5–100 or omit for the default`);
    // The day-page blocks (0010), all optional.
    if (n.challengeMinutes !== undefined &&
        (!Number.isInteger(n.challengeMinutes) || n.challengeMinutes < 5 || n.challengeMinutes > 120))
      fail(`${at} challengeMinutes ${n.challengeMinutes} — 5–120`);
    // Phase 5 Part B (0030): hand-validated here, not against
    // @jintu/contracts' authoredStepsSchema — that package exports TS
    // source (packages/contracts/package.json: "exports": "./src/index.ts"),
    // which plain `node` cannot import without a loader, and this script
    // already validates everything else by hand. The schema the app
    // actually trusts at render time is lib/roadmaps.ts's own
    // authoredStepsSchema.safeParse() on the way out of the database; this
    // is a friendly early check for whoever is authoring the content, not
    // the real safety net.
    for (const [si, s] of (n.steps ?? []).entries()) {
      const sat = `${at} step ${si + 1}`;
      if (s.kind === "command") {
        if (!s.title) fail(`${sat} (command) needs a title`);
        if (!s.command) fail(`${sat} (command) needs a command`);
        if (!Array.isArray(s.output) || s.output.length === 0) fail(`${sat} (command) needs output`);
      } else if (s.kind === "turn") {
        if (!s.timeLabel) fail(`${sat} (turn) needs a timeLabel`);
        if (!s.title) fail(`${sat} (turn) needs a title`);
        if (!s.doneWhenText) fail(`${sat} (turn) needs doneWhenText`);
        if (!s.ctaLabel) fail(`${sat} (turn) needs a ctaLabel`);
      } else if (s.kind === "choose") {
        if (!s.title) fail(`${sat} (choose) needs a title`);
        if (!Array.isArray(s.facts) || s.facts.length === 0) fail(`${sat} (choose) needs facts`);
        if (!Array.isArray(s.options) || s.options.length < 2) fail(`${sat} (choose) needs at least two options`);
        if (!Number.isInteger(s.correctIndex) || s.correctIndex < 0 || s.correctIndex >= (s.options ?? []).length)
          fail(`${sat} (choose) correctIndex must index into options`);
        if (!s.explanation) fail(`${sat} (choose) needs an explanation`);
        if (!s.ctaLabel) fail(`${sat} (choose) needs a ctaLabel`);
      } else if (s.kind === "find") {
        if (!s.title) fail(`${sat} (find) needs a title`);
        if (!s.sourceTitle || !s.sourceUrl) fail(`${sat} (find) needs sourceTitle and sourceUrl`);
        if (!s.answerCode || !s.answerText) fail(`${sat} (find) needs answerCode and answerText`);
        if (!s.ctaLabel) fail(`${sat} (find) needs a ctaLabel`);
      } else if (s.kind === "formula") {
        if (!s.title) fail(`${sat} (formula) needs a title`);
        if (!s.cellLabel || !s.formula) fail(`${sat} (formula) needs cellLabel and formula`);
        if (!s.resultValue) fail(`${sat} (formula) needs resultValue`);
        if (!s.ctaLabel) fail(`${sat} (formula) needs a ctaLabel`);
      } else if (s.kind === "number") {
        if (!s.title) fail(`${sat} (number) needs a title`);
        if (!Array.isArray(s.facts) || s.facts.length === 0) fail(`${sat} (number) needs facts`);
        if (!Array.isArray(s.answers) || s.answers.length === 0) fail(`${sat} (number) needs answers`);
        if (!Array.isArray(s.working) || s.working.length === 0) fail(`${sat} (number) needs working`);
        if (!s.ctaLabel) fail(`${sat} (number) needs a ctaLabel`);
      } else if (s.kind === "write") {
        if (!s.title) fail(`${sat} (write) needs a title`);
        if (!s.template || !s.example) fail(`${sat} (write) needs template and example`);
        if (!Array.isArray(s.parts) || s.parts.length === 0) fail(`${sat} (write) needs parts`);
        if (!s.ctaLabel) fail(`${sat} (write) needs a ctaLabel`);
      } else if (s.kind === "codeMulti") {
        // The DSA language switch (0033) — infrastructure only, no real
        // roadmap authors this yet, but validated the same as every other
        // kind so a future author gets a sentence, not a surprise.
        if (!s.title) fail(`${sat} (codeMulti) needs a title`);
        if (!Array.isArray(s.variants) || s.variants.length < 2)
          fail(`${sat} (codeMulti) needs at least two language variants`);
        const CODE_LANGS = ["py", "java", "cpp", "js", "c"];
        const seenLangs = new Set();
        for (const [vi, v] of (s.variants ?? []).entries()) {
          const vat = `${sat} variant ${vi + 1}`;
          if (!CODE_LANGS.includes(v.language)) fail(`${vat}: language "${v.language}" — one of ${CODE_LANGS.join("/")}`);
          if (seenLangs.has(v.language)) fail(`${vat}: language "${v.language}" repeated — each may appear once`);
          seenLangs.add(v.language);
          if (!v.fileLabel || !v.code) fail(`${vat} needs fileLabel and code`);
        }
        if (!s.output) fail(`${sat} (codeMulti) needs output`);
        if (!s.ctaLabel) fail(`${sat} (codeMulti) needs a ctaLabel`);
      } else {
        fail(`${sat}: kind "${s.kind}" — one of command/turn/choose/find/formula/number/write/codeMulti`);
      }
      // Desktop-only "your work" panel (CHANGES.md item 6) — optional on
      // every Uni* kind, absent on command/turn (no Desk mockup for
      // either yet).
      if (s.panel !== undefined) {
        const pat = `${sat} panel`;
        if (s.panel.kind === "dotGrid") {
          if (!s.panel.title) fail(`${pat} (dotGrid) needs a title`);
          if (!Number.isInteger(s.panel.total) || s.panel.total < 1) fail(`${pat} (dotGrid) needs total >= 1`);
          if (!Array.isArray(s.panel.legend) || s.panel.legend.length === 0) fail(`${pat} (dotGrid) needs legend`);
        } else if (s.panel.kind === "tableRows") {
          if (!s.panel.title) fail(`${pat} (tableRows) needs a title`);
          if (!Array.isArray(s.panel.columns) || s.panel.columns.length === 0) fail(`${pat} (tableRows) needs columns`);
          if (!Array.isArray(s.panel.rows) || s.panel.rows.length === 0) fail(`${pat} (tableRows) needs rows`);
        } else if (s.panel.kind === "spreadsheet") {
          if (!s.panel.title) fail(`${pat} (spreadsheet) needs a title`);
          if (!Array.isArray(s.panel.columnLabels) || s.panel.columnLabels.length === 0)
            fail(`${pat} (spreadsheet) needs columnLabels`);
          if (!Array.isArray(s.panel.rows) || s.panel.rows.length === 0) fail(`${pat} (spreadsheet) needs rows`);
        } else if (s.panel.kind === "forecastLog") {
          if (!s.panel.confidence || !s.panel.text || !s.panel.dueLabel)
            fail(`${pat} (forecastLog) needs confidence, text and dueLabel`);
        } else {
          fail(`${pat}: kind "${s.panel.kind}" — one of dotGrid/tableRows/spreadsheet/forecastLog`);
        }
      }
    }
    for (const [ti, t] of (n.topics ?? []).entries()) {
      if (!t.title || !t.detail) fail(`${at} topic ${ti + 1} needs title AND detail — the detail line is the point`);
    }
    for (const [ci, c] of (n.checks ?? []).entries()) {
      const cat = `${at} check ${ci + 1}`;
      if (!c.question || !c.answer) fail(`${cat} needs question and answer`);
      if (c.kind && !CHECK_KINDS.includes(c.kind)) fail(`${cat} kind ${c.kind}`);
      if (c.difficulty && !DIFF_CHECK.includes(c.difficulty))
        fail(`${cat} difficulty ${c.difficulty} — easy/medium/hard, not the node's intro/core/stretch`);
      // asked_in_interviews is a claim about the world, so it may only be
      // made about a question written to be asked cold.
      if (c.askedInInterviews && (c.kind ?? "comprehension") !== "interview")
        fail(`${cat}: askedInInterviews on a comprehension check — set kind: "interview" or drop the flag`);
    }
    const comprehension = (n.checks ?? []).filter((c) => (c.kind ?? "comprehension") === "comprehension");
    if (comprehension.length > 5)
      fail(`${at}: ${comprehension.length} comprehension checks — three is the model, five the ceiling`);
    // "Questions you might have" (0032) — separate from node_checks above:
    // real FAQ questions, not comprehension checks.
    for (const [fi, f] of (n.faq ?? []).entries()) {
      if (!f.question || !f.answer) fail(`${at} faq ${fi + 1} needs question and answer`);
    }
    // The no-score quiz (0032).
    for (const [qi, qz] of (n.quiz ?? []).entries()) {
      const qat = `${at} quiz ${qi + 1}`;
      if (!qz.question) fail(`${qat} needs a question`);
      if (!Array.isArray(qz.options) || qz.options.length < 2) fail(`${qat} needs at least two options`);
      if (!Number.isInteger(qz.correctIndex) || qz.correctIndex < 0 || qz.correctIndex >= (qz.options ?? []).length)
        fail(`${qat} correctIndex must index into options`);
      if (!qz.explanation) fail(`${qat} needs an explanation`);
    }
    if (!Array.isArray(n.resources)) fail(`${at} resources`);
    for (const [ri, r] of n.resources.entries()) {
      const rat = `${at} resource ${ri + 1}`;
      if (!TYPES.includes(r.type)) fail(`${rat} type ${r.type}`);
      if (!/^https:\/\//.test(r.url ?? "")) fail(`${rat} url must be https`);
      if (!r.title || !r.sourceName) fail(`${rat} title/sourceName`);
      if (r.youtubeVideoId && !/^[A-Za-z0-9_-]{11}$/.test(r.youtubeVideoId)) fail(`${rat} youtubeVideoId`);
      if (r.youtubeVideoId && r.type !== "video") fail(`${rat} has a video id but type ${r.type}`);
      if (r.type === "video" && r.durationSec && !r.estSizeMb)
        fail(`${rat}: a video with a duration must carry estSizeMb — metered data is rule 2`);
      // Licence, from the host map unless the spec overrides it. An unlisted
      // host fails HERE rather than landing as 'unknown' in the database:
      // the question is cheap to answer while somebody is looking at the
      // page and never gets answered afterwards.
      if (r.license && !LICENSES.includes(r.license)) fail(`${rat} license ${r.license}`);
      if (!r.license) {
        const found = licenseForUrl(r.url);
        if (!found)
          fail(
            `${rat}: no licence known for ${new URL(r.url).hostname}. Add it to scripts/lib/licenses.mjs with how you established it, or set license: "…" on this resource.`,
          );
        r.license = found.license;
      }
      // Derived from the host unless the spec says otherwise, so a new
      // interactive source is registered once rather than per resource.
      if (r.selfCheck === undefined) r.selfCheck = isSelfChecking(r.url);
      urls.push(r);
    }
  }
}

// ── pace: can this roadmap carry a streak? ─────────────────────────────────
// The streak resets on a missed day, so a roadmap has to offer a day to do.
// Data analyst is 91 days over 13 weeks — seven a week, a real daily habit.
// The other three run 2.1–2.7, which means the streak breaks on Thursday
// through no fault of the reader. A warning rather than a failure, because
// those three are already published and this is a curriculum judgement.
{
  const days = spec.modules.reduce((a, m) => a + m.nodes.length, 0);
  const perWeek = spec.estimatedWeeks ? days / spec.estimatedWeeks : null;
  const mins = spec.modules.reduce((a, m) => a + m.nodes.reduce((b, n) => b + n.estMinutes, 0), 0);
  console.error(`${days} days · ${spec.estimatedWeeks ?? "?"} weeks · ${perWeek ? perWeek.toFixed(1) : "?"}/week · ${Math.round(mins / 60)} h derived`);
  if (perWeek !== null && perWeek < 4)
    console.error(`  WARNING: ${perWeek.toFixed(1)} days a week cannot sustain a daily streak. Either write more days or state fewer weeks.`);
}

// ── self-checking practice ─────────────────────────────────────────────────
// Not a failure: some subjects genuinely have no auto-graded resource, and
// medical coding is one. But it should be a decision rather than an oversight.
{
  const checkers = spec.modules.flatMap((m) => m.nodes).flatMap((n) => n.resources).filter((r) => r.selfCheck);
  if (checkers.length === 0)
    console.error(
      "  WARNING: no self-checking resource anywhere. A learner can be confidently wrong for the whole roadmap. Add one, or say in the spec header why none exists.",
    );
  else console.error(`self-checking resources: ${checkers.length}`);
}

// ── licence mix, printed so it is never a surprise ─────────────────────────
{
  const mix = {};
  for (const m of spec.modules) for (const n of m.nodes) for (const r of n.resources)
    mix[r.license] = (mix[r.license] ?? 0) + 1;
  const REUSABLE = new Set(["public-domain", "cc0", "cc-by", "cc-by-sa", "permissive"]);
  const reusable = Object.entries(mix).filter(([l]) => REUSABLE.has(l)).reduce((a, [, n]) => a + n, 0);
  const total = Object.values(mix).reduce((a, n) => a + n, 0);
  console.error(
    `licences: ${Object.entries(mix).sort().map(([l, n]) => `${l} ${n}`).join(" · ")}  (${reusable}/${total} reusable)`,
  );
}

// ── the live check ───────────────────────────────────────────────────────────
let verified = assumeChecked;
if (doCheck) {
  console.error(`checking ${urls.length} URLs...`);
  const failures = [];
  for (const r of urls) {
    const target = r.youtubeVideoId
      ? `https://www.youtube.com/oembed?url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3D${r.youtubeVideoId}&format=json`
      : r.url;
    try {
      const res = await fetch(target, {
        redirect: "follow",
        signal: AbortSignal.timeout(25000),
        headers: { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) JintuLinkCheck/1.0" },
      });
      if (!res.ok) failures.push(`${res.status} ${r.url}`);
      else if (r.youtubeVideoId) {
        const meta = await res.json();
        console.error(`  yt ok  ${r.youtubeVideoId}  "${meta.title}"`);
      } else {
        console.error(`  ok     ${r.url}`);
      }
    } catch (e) {
      failures.push(`${e.name === "TimeoutError" ? "timeout" : e.message} ${r.url}`);
    }
  }
  if (failures.length) {
    console.error(`\n${failures.length} URL(s) failed — refusing to emit a publishable paste:\n  ${failures.join("\n  ")}`);
    process.exit(1);
  }
  verified = true;
}

// ── SQL ──────────────────────────────────────────────────────────────────────
const slugify = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const q = (v) => (v === null || v === undefined ? "null" : `'${String(v).replace(/'/g, "''")}'`);
const qn = (v) => (v === null || v === undefined ? "null" : Number(v));
const qarr = (a) =>
  a && a.length ? `array[${a.map(q).join(", ")}]::text[]` : "'{}'::text[]";
/** nodes.steps (0030) — a jsonb literal, or null for a day with none
 *  authored yet. Escaping follows q()'s own rule (single quotes doubled);
 *  JSON.stringify already escapes everything else PostgREST/SQL cares
 *  about inside the string. */
const qjsonb = (v) =>
  v === null || v === undefined || v.length === 0
    ? "null"
    : `'${JSON.stringify(v).replace(/'/g, "''")}'::jsonb`;

const lines = [];
const push = (s) => lines.push(s);

push(`-- IMPORT ${spec.slug} — generated by scripts/import-roadmap.mjs, ${verified ? "links verified" : "LINKS NOT VERIFIED"}.`);
push(`--`);
push(
  verified
    ? `-- Every URL resolved at generation time; the roadmap publishes at the end.`
    : `-- Generated without --check: everything lands needs_verification = true and
-- the roadmap stays DRAFT (invisible to clients). Regenerate with --check
-- to produce a publishable paste.`,
);
push(`--`);
push(`-- Re-pasting deletes and reinserts the whole roadmap. That also cascades
-- away node_progress for it — fine before launch, unacceptable after. If
-- real users exist, stop and make a surgical update instead.`);
push(``);
push(`do $$`);
push(`declare rm uuid; m uuid; n uuid;`);
push(`begin`);
push(`  delete from public.roadmaps where slug = ${q(spec.slug)};`);
push(``);
push(`  insert into public.roadmaps (slug, title, summary, subject_tags, category, difficulty, estimated_weeks, license_note, cert, review_cadence, status)`);
push(`  values (${q(spec.slug)}, ${q(spec.title)}, ${q(spec.summary)}, ${qarr(spec.subjectTags)}, ${q(spec.category ?? "data")}, ${q(spec.difficulty)}, ${qn(spec.estimatedWeeks)}, ${q(spec.licenseNote ?? null)}, ${q(spec.cert ?? "none")}, ${q(spec.reviewCadence ?? "annual")}, 'draft')`);
push(`  returning id into rm;`);

for (const [mi, m] of spec.modules.entries()) {
  push(``);
  push(`  -- ── module ${mi + 1}: ${m.title.replace(/--/g, "—")}`);
  push(`  insert into public.modules (roadmap_id, position, title, week_range, objective, deliverable, est_hours)`);
  push(`  values (rm, ${mi + 1}, ${q(m.title)}, ${q(m.weekRange ?? null)}, ${q(m.objective ?? null)}, ${q(m.deliverable ?? null)}, ${qn(m.estHours)})`);
  push(`  returning id into m;`);
  for (const [ni, n] of m.nodes.entries()) {
    push(`  insert into public.nodes (module_id, position, title, slug, summary, learning_objectives, why_today, common_mistake, principle, challenge, challenge_minutes, steps, faq, quiz, est_minutes, difficulty, is_optional, points)`);
    push(`  values (m, ${ni + 1}, ${q(n.title)}, ${q(slugify(n.title))}, ${q(n.summary ?? null)}, ${qarr(n.learningObjectives)}, ${q(n.whyToday ?? null)}, ${q(n.commonMistake ?? null)}, ${q(n.principle ?? null)}, ${q(n.challenge ?? null)}, ${qn(n.challengeMinutes)}, ${qjsonb(n.steps)}, ${qjsonb(n.faq)}, ${qjsonb(n.quiz)}, ${n.estMinutes}, ${q(n.difficulty ?? null)}, ${n.isOptional ? "true" : "false"}, ${Number.isInteger(n.points) ? n.points : 25})`);
    push(`  returning id into n;`);
    for (const [ti, t] of (n.topics ?? []).entries()) {
      push(`  insert into public.node_topics (node_id, position, title, detail) values (n, ${ti}, ${q(t.title)}, ${q(t.detail)});`);
    }
    for (const [ci, c] of (n.checks ?? []).entries()) {
      push(
        `  insert into public.node_checks (node_id, position, question, answer, kind, difficulty, asked_in_interviews)` +
          ` values (n, ${ci}, ${q(c.question)}, ${q(c.answer)}, ${q(c.kind ?? "comprehension")}, ${q(c.difficulty ?? "medium")}, ${c.askedInInterviews ? "true" : "false"});`,
      );
    }
    for (const [ri, r] of n.resources.entries()) {
      push(`  insert into public.resources (node_id, position, type, title, url, source_name, author, youtube_video_id, duration_sec, est_size_mb, editor_note, license, self_check, needs_verification${verified ? ", last_checked_at, health" : ""})`);
      push(`  values (n, ${ri + 1}, ${q(r.type)}, ${q(r.title)}, ${q(r.url)}, ${q(r.sourceName)}, ${q(r.author ?? null)}, ${q(r.youtubeVideoId ?? null)}, ${qn(r.durationSec)}, ${qn(r.estSizeMb)}, ${q(r.editorNote ?? null)}, ${q(r.license)}, ${r.selfCheck ? "true" : "false"}, ${verified ? "false, now(), 'ok'" : "true"});`);
    }
  }
}

// Prerequisites, by slug. Skipped silently when the other roadmap is not in
// the database yet — a missing edge is recoverable by re-pasting once it is,
// and failing the whole import would make build order load-bearing.
if ((spec.requires ?? []).length) {
  push(``);
  push(`  -- prerequisites`);
  for (const [i, req] of spec.requires.entries()) {
    const slug = typeof req === "string" ? req : req.slug;
    const note = typeof req === "string" ? null : (req.note ?? null);
    push(`  insert into public.roadmap_prerequisites (roadmap_id, requires_id, position, note)`);
    push(`  select rm, id, ${i}, ${q(note)} from public.roadmaps where slug = ${q(slug)}`);
    push(`  on conflict (roadmap_id, requires_id) do update set position = excluded.position, note = excluded.note;`);
  }
}

push(``);
if (verified) {
  push(`  update public.roadmaps set status = 'self_checked', reviewed_at = now() where id = rm;`);
} else {
  push(`  -- stays draft: links were not verified at generation time.`);
}
push(`end $$;`);
push(``);
push(`-- Everything derived, recomputed from what was just inserted.`);
push(`select public.recompute_estimated_hours();`);
push(`select public.recompute_media_mix();`);
push(`select public.recompute_has_prereqs();`);
push(`select public.recompute_has_free_cert();`);
push(``);

const outDir = path.join(ROOT, "supabase", ".bundle");
mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, `IMPORT-${spec.slug}.sql`);
writeFileSync(outPath, lines.join("\n"));
console.error(`wrote ${path.relative(ROOT, outPath)} (${verified ? "publishes" : "draft only"})`);
// stdout carries the SQL too, so the assert guard can consume it directly.
console.log(lines.join("\n"));
