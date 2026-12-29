/**
 * Proves the fresh baseline is what the pivot says it is.
 *
 *   node scripts/assert-baseline.mjs
 *
 * The repo used to implement a verification platform; the baseline replaces
 * it with an aggregator/roadmap schema. This guard asserts the properties
 * that define the new product and the ones that must not regress:
 *
 *   - applies cleanly from scratch, seed included
 *   - RLS is enabled on EVERY public table, no exceptions
 *   - a published roadmap is readable with no account; a draft never is
 *   - progress, saves, points, streaks and cards are private per user
 *   - clients cannot mint points or fake streaks (no write policies)
 *   - ONE points ledger — no ledger/verification/archetype columns anywhere
 *   - no third-party content columns (transcript/full_text) anywhere
 *   - the 18+ gate and granular consents survived the pivot intact
 *
 * PGlite does not enforce role grants the way live Postgres does unless the
 * role is actually assumed; we `set local role` inside transactions exactly
 * as the previous guards did.
 */
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { SHIM } from "./lib/pglite-shim.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

let passed = 0;
const failures = [];
const check = (ok, label, detail) => {
  if (ok) { passed++; console.log(`  ok    ${label}`); }
  else { failures.push(label); console.log(`  FAIL  ${label}${detail ? ` — ${detail}` : ""}`); }
};

const db = await PGlite.create();
await db.exec(SHIM);

console.log("── applies cleanly from scratch ────────────────────────────");
for (const f of readdirSync(path.join(ROOT, "supabase", "migrations")).filter((f) => f.endsWith(".sql")).sort()) {
  await db.exec(readFileSync(path.join(ROOT, "supabase", "migrations", f), "utf8"));
}
await db.exec(readFileSync(path.join(ROOT, "supabase", "seed.sql"), "utf8"));
check(true, "migrations + seed applied");

const rows = async (q, p = []) => (await db.query(q, p)).rows;
const one = async (q, p = []) => (await rows(q, p))[0];

// Every table the pivot specifies, nothing the old product left behind.
const expected = [
  "activity_days", "audit_log", "auth_attempts", "colleges", "consent_events",
  "consents", "course_attempts", "course_certificates", "decisions", "help_requests", "link_checks", "modules", "nodes", "node_checks", "node_progress",
  "node_topics", "notifications", "notify_requests", "plus_subscriptions", "point_events", "profiles",
  "review_cards", "roadmap_enrollments", "roadmap_prerequisites", "roadmaps",
  "resources", "public_profiles", "reminder_prefs", "saved_resources",
  "streaks", "topic_requests",
].sort();
const actual = (await rows(
  `select relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind = 'r' order by relname`,
)).map((r) => r.relname);
check(
  JSON.stringify(actual) === JSON.stringify(expected),
  `exactly the thirty baseline tables exist`,
  `got: ${actual.join(", ")}`,
);

const noRls = (await rows(
  `select relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity`,
)).map((r) => r.relname);
check(noRls.length === 0, "RLS is enabled on every table", noRls.join(", "));

console.log("\n── nothing of the old product survived ─────────────────────");
const oldTables = (await rows(
  `select table_name from information_schema.tables where table_schema = 'public'
   and table_name in ('tracks','paths','assignments','rubrics','submissions','gradings',
     'peer_reviews','answer_keys','assignment_answer_keys','assignment_defect_keys',
     'daily_reps','ai_usage','budget_guards','readiness_scores','topic_votes',
     'course_proposals','enrollments','cohorts','waitlist','orders')`,
)).map((r) => r.table_name);
check(oldTables.length === 0, "no verification-product table exists", oldTables.join(", "));

const badCols = (await rows(
  `select table_name || '.' || column_name as c from information_schema.columns
   where table_schema = 'public' and column_name in
     ('ledger','verification','archetype','evidenced_score','transcript','full_text')`,
)).map((r) => r.c);
check(badCols.length === 0, "one ledger, no verification columns, no content columns", badCols.join(", "));

console.log("\n── the catalogue is public; drafts are not ─────────────────");
// seed ships one DRAFT roadmap; publish a second one to test both sides.
const pub = await one(`
  insert into public.roadmaps (slug, title, summary, difficulty, status)
  values ('spring-boot', 'Spring Boot', 'From servlet to production service.', 'intermediate', 'self_checked')
  returning id`);
const mod = await one(
  `insert into public.modules (roadmap_id, position, title) values ($1, 1, 'HTTP and the container') returning id`,
  [pub.id],
);
const node = await one(
  `insert into public.nodes (module_id, position, title, est_minutes) values ($1, 1, 'What a servlet is', 25) returning id`,
  [mod.id],
);
await db.exec(
  `insert into public.resources (node_id, position, type, title, url, source_name)
   values ('${node.id}', 1, 'read', 'Official servlet overview', 'https://example.org/servlets', 'Spring docs')`,
);

const asAnon = async (sql) => {
  await db.exec("begin; set local role anon;");
  try { return await rows(sql); } finally { await db.exec("commit;"); }
};
const anonSees = await asAnon("select slug from public.roadmaps order by slug");
check(
  anonSees.length === 1 && anonSees[0].slug === "spring-boot",
  "anon reads the published roadmap and cannot see the draft",
  JSON.stringify(anonSees),
);
const anonNodes = await asAnon("select title from public.nodes");
check(anonNodes.length === 1, "anon reads nodes of published roadmaps only", JSON.stringify(anonNodes));
const anonResources = await asAnon("select url from public.resources");
check(anonResources.length === 1, "anon reads resources of published roadmaps only");

let fakeStatus = false;
try {
  await db.exec(`update public.roadmaps set status = 'archived' where id = '${pub.id}'`);
  fakeStatus = true;
} catch { /* roadmaps_status_check */ }
check(!fakeStatus, "roadmap status is one of the three fixed levels — no made-up value");

let reviewedWithoutReviewer = false;
try {
  await db.exec(`update public.roadmaps set status = 'practitioner_reviewed' where id = '${pub.id}'`);
  reviewedWithoutReviewer = true;
} catch { /* roadmaps_review_fields_required_when_reviewed */ }
check(!reviewedWithoutReviewer, "practitioner_reviewed is refused without a named reviewer and a date");

await db.exec(`
  update public.roadmaps
  set status = 'practitioner_reviewed', reviewed_by_name = 'Asha Verma',
      reviewed_by_title = 'Senior backend engineer', reviewed_on = current_date
  where id = '${pub.id}'`);
const reviewedAnon = await asAnon(`select slug from public.roadmaps where id = '${pub.id}'`);
check(
  reviewedAnon.length === 1,
  "practitioner_reviewed is public too — it is not a second draft state",
);

console.log("\n── the holding page's notify-me form (0035) ────────────────");
const notifyEmail = "probe-notify@example.org";
const consent = "Email me once when the roadmaps I picked open.";
await asAnon(`insert into public.notify_requests (email, roadmap_id, channel, consent_text)
              values ('${notifyEmail}', '${pub.id}', 'email', '${consent}')`);
let notifyReadable = false;
try {
  await asAnon(`select id from public.notify_requests where email = '${notifyEmail}'`);
  notifyReadable = true;
} catch { /* no select grant for anon or authenticated — insert-only */ }
check(!notifyReadable, "a signed-out visitor can insert a notify request but never read one back");

let duplicateNotify = false;
try {
  await db.exec(`insert into public.notify_requests (email, roadmap_id, channel, consent_text)
                 values ('${notifyEmail}', '${pub.id}', 'email', '${consent}')`);
  duplicateNotify = true;
} catch { /* notify_requests unique(email, roadmap_id, channel) */ }
check(!duplicateNotify, "the same email+roadmap+channel cannot be inserted twice — a duplicate submit adds no row");

let badEmail = false;
try {
  await db.exec(`insert into public.notify_requests (email, roadmap_id, channel, consent_text)
                 values ('not-an-email', '${pub.id}', 'email', '${consent}')`);
  badEmail = true;
} catch { /* notify_requests email CHECK */ }
check(!badEmail, "a malformed email is rejected by the table itself, not just the client form");

let badChannel = false;
try {
  await db.exec(`insert into public.notify_requests (email, roadmap_id, channel, consent_text)
                 values ('channel-probe@example.org', '${pub.id}', 'sms', '${consent}')`);
  badChannel = true;
} catch { /* notify_requests channel CHECK */ }
check(!badChannel, "channel is email or whatsapp only — no made-up value");

let notifyKindRejected = false;
try {
  await db.exec(`insert into public.auth_attempts (kind, email_hash) values ('notify_request', repeat('a', 64))`);
} catch {
  notifyKindRejected = true;
}
check(!notifyKindRejected, "auth_attempts accepts notify_request as a rate-limit kind (0035 widened the CHECK)");

console.log("\n── progress is private per user ────────────────────────────");
const [ua, ub] = (await rows(
  `insert into auth.users (id) values (gen_random_uuid()), (gen_random_uuid()) returning id`,
)).map((r) => r.id);
for (const u of [ua, ub]) {
  await db.exec(
    `insert into public.profiles (id, phone, is_adult_confirmed) values ('${u}', '+91${u.slice(0, 8)}', true)`,
  );
}
const as = async (uid, sql) => {
  await db.exec(`begin; set local role authenticated; set local jintu.uid = '${uid}';`);
  try { return await rows(sql); } finally { await db.exec("commit;"); }
};
const asFails = async (uid, sql) => {
  await db.exec(`begin; set local role authenticated; set local jintu.uid = '${uid}';`);
  try { await rows(sql); return false; }
  catch { return true; }
  finally { await db.exec("rollback;"); }
};

await as(ua, `insert into public.node_progress (user_id, node_id, status, completed_at)
              values ('${ua}', '${node.id}', 'done', now()) returning node_id`);
check(
  (await as(ub, "select * from public.node_progress")).length === 0,
  "one user's progress is invisible to another",
);
check(
  await asFails(ub, `insert into public.node_progress (user_id, node_id) values ('${ua}', '${node.id}')`),
  "nobody can write progress as someone else",
);

await as(ua, `insert into public.saved_resources (user_id, resource_id)
              select '${ua}', id from public.resources returning resource_id`);
check(
  (await as(ua, "delete from public.saved_resources returning resource_id")).length === 1 &&
  (await as(ub, "delete from public.saved_resources returning resource_id")).length === 0,
  "saves are unsaveable by their owner only",
);

console.log("\n── clients cannot mint momentum ────────────────────────────");
check(
  await asFails(ua, `insert into public.point_events (user_id, source_type, source_id, points)
                     values ('${ua}', 'node', '${node.id}', 10)`),
  "a client cannot insert point_events",
);
check(
  await asFails(ua, `insert into public.streaks (user_id, current_days) values ('${ua}', 400)`),
  "a client cannot write streaks",
);
// ub, not ua: ua's tick above already earned through the award trigger
// (0008), so the owner-level seed insert here must use a user with no
// award yet — the point is the uniqueness rule, not the trigger.
await db.exec(`insert into public.point_events (user_id, source_type, source_id, points)
               values ('${ub}', 'node', '${node.id}', 10)`);
let doubled = false;
try {
  await db.exec(`insert into public.point_events (user_id, source_type, source_id, points)
                 values ('${ub}', 'node', '${node.id}', 10)`);
  doubled = true;
} catch { /* point_events_once_ever */ }
check(!doubled, "finishing the same node twice earns once");

console.log("\n── review cards are the user's own words, own rows ─────────");
await as(ua, `insert into public.review_cards (user_id, node_id, front, back)
              values ('${ua}', '${node.id}', 'What is a servlet?', 'A Java class handling HTTP inside a container.')
              returning id`);
check(
  (await as(ub, "select * from public.review_cards")).length === 0,
  "cards are invisible across users",
);

console.log("\n── the Decide step's own rows (0036) ────────────────────────");
await as(ua, `insert into public.decisions (user_id, roadmap_id, node_id, step_id, option_id, reason)
              values ('${ua}', '${pub.id}', '${node.id}', 'authored-what-a-servlet-is-0', 'a',
                      'Repeat buyers already trust the taste, and this keeps the margin.')`);
check(
  (await as(ub, "select * from public.decisions")).length === 0,
  "a decision is invisible to another user",
);
check(
  await asFails(ub, `insert into public.decisions (user_id, roadmap_id, node_id, step_id, option_id, reason)
                     values ('${ua}', '${pub.id}', '${node.id}', 'authored-what-a-servlet-is-0', 'b',
                             'Not my decision to make, but trying anyway.')`),
  "nobody can write a decision as someone else",
);
let shortReason = false;
try {
  await as(ua, `insert into public.decisions (user_id, roadmap_id, node_id, step_id, option_id, reason)
                values ('${ua}', '${pub.id}', '${node.id}', 'authored-what-a-servlet-is-1', 'a', 'Too short')`);
  shortReason = true;
} catch { /* decisions reason length CHECK — mirrors V2Decide's own 15-char CTA gate */ }
check(!shortReason, "a reason under 15 characters is refused, same floor the client enforces before Lock in");
// "Change my answer" updates the SAME row — the unique (user, node, step)
// constraint is what makes that an upsert rather than a second decision.
let secondDecision = false;
try {
  await db.exec(`insert into public.decisions (user_id, roadmap_id, node_id, step_id, option_id, reason)
                 values ('${ua}', '${pub.id}', '${node.id}', 'authored-what-a-servlet-is-0', 'b',
                         'A different reason for the exact same step.')`);
  secondDecision = true;
} catch { /* decisions_user_id_node_id_step_id_key */ }
check(!secondDecision, "the same user cannot have two decisions on the same step — Change my answer must update, not insert");

await as(ua, `update public.decisions set option_id = 'c', reason = 'Actually, the smaller jar keeps the price line the same.'
              where user_id = '${ua}' and node_id = '${node.id}' and step_id = 'authored-what-a-servlet-is-0'`);
check(
  (await as(ua, `select option_id from public.decisions where node_id = '${node.id}' and step_id = 'authored-what-a-servlet-is-0'`))[0]
    ?.option_id === "c",
  "changing an answer updates the existing row in place",
);

console.log("\n── final tests and certificates (0039) ──────────────────────");
const dealt = `'[{"id":"upi-1a","order":[0,1,2]}]'::jsonb`;
check(
  await asFails(ua, `insert into public.course_attempts (user_id, course, questions, out_of) values ('${ua}', 'upi-safety', ${dealt}, 10)`),
  "a browser cannot start an attempt of its own making",
);
const attempt = async (uid, passed) => (await one(`
  insert into public.course_attempts (user_id, course, questions, out_of, submitted_at, score, passed)
  values ('${uid}', 'upi-safety', ${dealt}, 10, now(), ${passed ? 9 : 4}, ${passed}) returning id`)).id;
const failedTry = await attempt(ua, false);
const passedTry = await attempt(ua, true);
check(
  await asFails(ua, `update public.course_attempts set passed = true, score = 10 where id = '${failedTry}'`),
  "a browser cannot turn a fail into a pass",
);
const certify = (uid, attemptId, code, name = "Asha Rao") => rows(`
  insert into public.course_certificates (code, user_id, course, attempt_id, name, score, out_of)
  values ('${code}', '${uid}', 'upi-safety', '${attemptId}', '${name}', 9, 10)`);
const refused = async (run) => { try { await run(); return false; } catch { return true; } };
check(
  await asFails(ua, `insert into public.course_certificates (code, user_id, course, attempt_id, name, score, out_of)
    values ('aaaaaaaaaaaaaaaa', '${ua}', 'upi-safety', '${passedTry}', 'Asha Rao', 9, 10)`),
  "a browser cannot issue itself a certificate, even after a real pass",
);
check(await refused(() => certify(ua, failedTry, "aaaaaaaaaaaaaaaa")), "no certificate can point at a failed attempt, whoever writes it");
check(await refused(() => certify(ub, passedTry, "aaaaaaaaaaaaaaaa")), "nor at somebody else's pass");
await certify(ua, passedTry, "aaaaaaaaaaaaaaaa");
check(await refused(async () => certify(ua, await attempt(ua, true), "bbbbbbbbbbbbbbbb")), "one certificate per person per course");
check((await as(ua, "select code from public.course_certificates")).length === 1, "a person can read their own certificate");
check(
  (await as(ub, "select code from public.course_certificates")).length === 0 &&
    (await as(ub, "select id from public.course_attempts")).length === 0,
  "and nobody else's certificates or attempts",
);
check(await refused(() => asAnon("select code from public.course_certificates")), "a visitor with no account cannot list certificates");
check(
  await refused(() => rows(`insert into public.course_attempts (user_id, course, questions, out_of, submitted_at) values ('${ua}', 'upi-safety', ${dealt}, 10, now())`)),
  "an attempt cannot be submitted without a mark",
);

console.log("\n── Jintu Plus subscriptions (0040) ─────────────────────────");
const subscribe = (uid, id, status = "active", mode = "test") => rows(`
  insert into public.plus_subscriptions (id, user_id, mode, plan, status) values ('${id}', '${uid}', '${mode}', 'monthly', '${status}')`);
check(
  await asFails(ua, `insert into public.plus_subscriptions (id, user_id, mode, plan, status, paid_until)
    values ('sub_mine', '${ua}', 'test', 'yearly', 'active', now() + interval '1 year')`),
  "a browser cannot give itself Plus",
);
await subscribe(ua, "sub_a1", "created");
check(await refused(() => subscribe(ua, "sub_a2")), "one open subscription per person");
await rows("update public.plus_subscriptions set status = 'cancelled' where id = 'sub_a1'");
await subscribe(ua, "sub_a2");
check((await as(ua, "select id from public.plus_subscriptions")).length === 2, "a person can start again after cancelling, and read their own");
check(await asFails(ua, "update public.plus_subscriptions set paid_until = now() + interval '9 years'"), "but cannot extend it");
check((await as(ub, "select id from public.plus_subscriptions")).length === 0, "nobody else can see it");
check(await refused(() => asAnon("select id from public.plus_subscriptions")), "nor can a visitor with no account");

console.log("\n── the auth v3 surface stays server-side ───────────────────");
// The enumeration tradeoff is contained by grants: only the service role may
// ask whether an email exists. PGlite enforces EXECUTE for assumed roles the
// same way live Postgres does.
const probeAs = async (role, uid) => {
  await db.exec(`begin; set local role ${role};${uid ? ` set local jintu.uid = '${uid}';` : ""}`);
  try { await rows(`select public.email_registered('probe@example.org')`); return "allowed"; }
  catch { return "denied"; }
  finally { await db.exec("rollback;"); }
};
check((await probeAs("anon")) === "denied", "anon cannot call email_registered");
check((await probeAs("authenticated", ua)) === "denied", "authenticated cannot call email_registered");
check(
  (await one(`select public.email_registered('probe@example.org') ok`)).ok === false &&
  (await (async () => {
    await db.exec(`insert into auth.users (id, email) values (gen_random_uuid(), 'probe@example.org')`);
    return (await one(`select public.email_registered('PROBE@Example.Org') ok`)).ok;
  })()) === true,
  "email_registered answers case-insensitively for the service role",
);

console.log("\n── the compliance posture survived the pivot ───────────────");
let minor = false;
try {
  const u = (await rows(`insert into auth.users (id) values (gen_random_uuid()) returning id`))[0].id;
  await db.exec(`insert into public.profiles (id, phone, is_adult_confirmed) values ('${u}', '+919999', false)`);
  minor = true;
} catch { /* profiles_must_be_adult */ }
check(!minor, "a profile cannot exist without an affirmative 18+ confirmation");

await as(ua, `insert into public.consents (user_id, purpose, notice_version) values ('${ua}', 'analytics', 'v1') returning id`);
let doubleConsent = false;
try {
  await as(ua, `insert into public.consents (user_id, purpose, notice_version) values ('${ua}', 'analytics', 'v1') returning id`);
  doubleConsent = true;
} catch { /* one active per purpose */ }
check(!doubleConsent, "at most one live consent per purpose");
let bundled = false;
try {
  await as(ua, `insert into public.consents (user_id, purpose, notice_version) values ('${ua}', 'everything', 'v1') returning id`);
  bundled = true;
} catch { /* purpose CHECK */ }
check(!bundled, "consent purposes are a closed list — no bundled catch-all");

let fakeAnimal = false;
try {
  await as(ua, `update public.profiles set avatar_animal = 'dragon' where id = '${ua}'`);
  fakeAnimal = true;
} catch { /* avatar_animal CHECK */ }
check(!fakeAnimal, "the avatar is one of the 16 fixed animals — no made-up value");

// The DSA language switch (0033) — infrastructure only, no real roadmap
// uses it yet, but the CHECK itself is real and worth guarding.
let fakeLanguage = false;
try {
  await as(ua, `update public.profiles set code_language = 'cobol' where id = '${ua}'`);
  fakeLanguage = true;
} catch { /* code_language CHECK */ }
check(!fakeLanguage, "the DSA language switch is one of the five fixed languages — no made-up value");
check(
  (await as(ua, `select code_language from public.profiles where id = '${ua}'`))[0].code_language === null,
  "code_language starts null — no preference set yet, not a default silently baked in",
);

console.log("\n── the consent log is append-only, and user-scoped ─────────");
await as(ua, `insert into public.consent_events (user_id, purpose, granted, notice_version)
              values ('${ua}', 'reminders', true, 'v1') returning id`);
check(
  (await as(ub, "select * from public.consent_events")).length === 0,
  "RLS stops user A reading user B's consent events",
);
let falseCoreService = false;
try {
  await as(ua, `insert into public.consent_events (user_id, purpose, granted, notice_version)
                values ('${ua}', 'core_service', false, 'v1')`);
  falseCoreService = true;
} catch { /* consent_events_core_service_never_withdrawn */ }
check(!falseCoreService, "core_service can never be logged as withdrawn");
// No USING policy for update/delete, on purpose (append-only). Depending on
// whether the role's table-level grant even extends to UPDATE/DELETE, a
// missing policy surfaces either as a thrown permission error or as an
// affected-rows count of zero (RLS's implicit "no rows visible" filter) —
// same two-shaped hedge as deniedOrEmpty above, just for the owner's own
// row instead of anon's.
const deniedOrNoop = async (uid, sql) => {
  await db.exec(`begin; set local role authenticated; set local jintu.uid = '${uid}';`);
  try { return (await rows(sql)).length === 0; }
  catch { return true; }
  finally { await db.exec("rollback;"); }
};
check(
  await deniedOrNoop(ua, `update public.consent_events set granted = false where user_id = '${ua}' returning id`),
  "a consent event cannot be edited after the fact, even by its own owner",
);
check(
  await deniedOrNoop(ua, `delete from public.consent_events where user_id = '${ua}' returning id`),
  "a consent event cannot be deleted by its own owner — append-only means append-only",
);

console.log("\n── a help request is insert-and-read-your-own, never edited ─");
await as(ua, `insert into public.help_requests (user_id, node_id, step_context, message)
              values ('${ua}', '${node.id}', 'Step 5 · Ask Git what it sees', 'My terminal says nothing happened') returning id`);
check(
  (await as(ub, "select * from public.help_requests")).length === 0,
  "RLS stops user A reading user B's help requests",
);
check(
  await deniedOrNoop(ua, `update public.help_requests set status = 'reviewed' where user_id = '${ua}' returning id`),
  "a help request cannot be edited after the fact, even by its own owner",
);
check(
  await deniedOrNoop(ua, `delete from public.help_requests where user_id = '${ua}' returning id`),
  "a help request cannot be deleted by its own owner",
);
let emptyHelpMessage = false;
try {
  await as(ua, `insert into public.help_requests (user_id, node_id, step_context, message)
                values ('${ua}', '${node.id}', 'Step 1', '')`);
  emptyHelpMessage = true;
} catch { /* help_requests message length CHECK */ }
check(!emptyHelpMessage, "a help request cannot be empty");

console.log("\n── service-side tables are unreachable from clients ────────");
// With no grant at all, the select is DENIED outright — stronger than an
// empty result, and exactly what "service-role only" should mean.
const deniedOrEmpty = async (role, uid, sql) => {
  await db.exec(`begin; set local role ${role};${uid ? ` set local jintu.uid = '${uid}';` : ""}`);
  try { return (await rows(sql)).length === 0; }
  catch { return true; }
  finally { await db.exec("rollback;"); }
};
for (const t of ["notifications", "link_checks", "audit_log", "auth_attempts"]) {
  check(
    (await deniedOrEmpty("authenticated", ua, `select * from public.${t}`)) &&
    (await deniedOrEmpty("anon", null, `select * from public.${t}`)),
    `${t} is invisible to every client`,
  );
}

await db.close();
console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length) process.exit(1);
