import "server-only";
import { authoredStepsSchema, faqSchema, quizSchema, type AuthoredStep, type Faq, type Quiz } from "@jintu/contracts";
import { createPublicClient } from "@/lib/supabase/public";
import { describeSupabaseError } from "@/lib/supabase/errors";
import { retryRead } from "@/lib/supabase/retry";

/** nodes.steps (0030) is unvalidated jsonb at the database — a malformed
 *  or still-in-progress row degrades to null (the generic auto-converted
 *  steps) rather than taking the whole day down. */
function parseAuthoredSteps(raw: unknown, nodeSlug: string): AuthoredStep[] | null {
  if (raw === null || raw === undefined) return null;
  const parsed = authoredStepsSchema.safeParse(raw);
  if (!parsed.success) {
    console.error(`[roadmaps] ${nodeSlug}: malformed nodes.steps, falling back to generic steps`, parsed.error.message);
    return null;
  }
  return parsed.data;
}

/** nodes.faq / nodes.quiz (0032) — same degrade-to-null posture as steps
 *  above: a malformed row just means no faq step / no quiz for that day. */
function parseJsonbOrNull<T>(raw: unknown, schema: { safeParse: (v: unknown) => { success: boolean; data?: T; error?: { message: string } } }, nodeSlug: string, field: string): T | null {
  if (raw === null || raw === undefined) return null;
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    console.error(`[roadmaps] ${nodeSlug}: malformed nodes.${field}, falling back to none`, parsed.error?.message);
    return null;
  }
  return parsed.data ?? null;
}

/**
 * Read layer for the catalogue: roadmaps → modules → nodes → resources.
 *
 * Everything here goes through the session-less anon client on purpose. The
 * catalogue is public by RLS policy — a published roadmap renders for someone
 * with no account, and that is the SEO surface — so these reads must never
 * depend on a cookie. Progress is a different lib (progress.ts) precisely
 * because it is the opposite: always per-user, never public.
 *
 * Ordering happens in JS after the fetch. PostgREST can order nested embeds,
 * but the dotted referencedTable syntax is easy to get silently wrong — a
 * mis-spelled path returns unordered rows, not an error — and position sorts
 * of a few dozen rows cost nothing here.
 */

export type ResourceType = "read" | "video" | "doc" | "case_study" | "tool" | "latest";

export type NodeResource = {
  id: string;
  position: number;
  type: ResourceType;
  title: string;
  url: string;
  sourceName: string;
  author: string | null;
  youtubeVideoId: string | null;
  durationSec: number | null;
  estSizeMb: number | null;
  editorNote: string | null;
  health: "unchecked" | "ok" | "flaky" | "broken";
};

export type NodeTopic = { position: number; title: string; detail: string };
export type NodeCheck = { position: number; question: string; answer: string };

export type RoadmapNode = {
  id: string;
  slug: string;
  position: number;
  title: string;
  summary: string | null;
  learningObjectives: string[];
  /** The day-page blocks (0010). All optional: a day renders what it has. */
  whyToday: string | null;
  commonMistake: string | null;
  principle: string | null;
  challenge: string | null;
  challengeMinutes: number | null;
  /** Phase 5 Part B, migration 0030 — null for every day until it is hand-
   *  authored. Validated on read; a malformed row degrades to null rather
   *  than throwing, same posture as a missing field. */
  authoredSteps: AuthoredStep[] | null;
  /** Phase 5 Part C, migration 0032 — "Questions you might have" and the
   *  no-score quiz. Null until a day is hand-authored for either. */
  faq: Faq | null;
  quiz: Quiz | null;
  topics: NodeTopic[];
  checks: NodeCheck[];
  estMinutes: number;
  points: number;
  difficulty: "intro" | "core" | "stretch" | null;
  isOptional: boolean;
  resources: NodeResource[];
};

export type RoadmapModule = {
  id: string;
  position: number;
  title: string;
  weekRange: string | null;
  objective: string | null;
  deliverable: string | null;
  estHours: number | null;
  nodes: RoadmapNode[];
};

/** StatusKit's three levels — `draft` never reaches here (RLS hides it from
 *  the anon/authenticated reads this file uses), so only these two show. */
export type RoadmapStatus = "self_checked" | "practitioner_reviewed";

/**
 * Whether a roadmap row (however it was fetched — a raw embedded join
 * included, not just getRoadmap()/getRoadmapSummaries()) is one a link can
 * safely point at. Replaced the old `status === "published"` check that
 * 0034 made permanently false: every roadmap is `self_checked` or
 * `practitioner_reviewed` now, never the old single value, so "not draft"
 * is the correct test, not an enumeration that a future status would
 * silently fall through.
 */
export const isOpenRoadmapStatus = (status: string): boolean => status !== "draft";

export type ReviewInfo = {
  status: RoadmapStatus;
  /** Set only when status is practitioner_reviewed. */
  reviewedByName: string | null;
  reviewedByTitle: string | null;
  /** YYYY-MM-DD. */
  reviewedOn: string | null;
};

export type Roadmap = ReviewInfo & {
  id: string;
  slug: string;
  title: string;
  summary: string;
  subjectTags: string[];
  difficulty: "beginner" | "intermediate" | "advanced";
  estimatedWeeks: number | null;
  estimatedHours: number | null;
  licenseNote: string | null;
  modules: RoadmapModule[];
};

export type RoadmapSummary = ReviewInfo & {
  slug: string;
  title: string;
  summary: string;
  subjectTags: string[];
  difficulty: Roadmap["difficulty"];
  estimatedWeeks: number | null;
  estimatedHours: number | null;
  moduleCount: number;
  nodeCount: number;
  /** 0017's facet columns. See the fallback note in listPublishedRoadmaps. */
  category: "data" | "software" | "business" | "health" | "judgement" | "everyday" | "foundations";
  mediaMix: "reading" | "mixed" | "video";
  hasFreeCert: boolean;
  hasPrereqs: boolean;
  createdAt: string;
};

const byPosition = <T extends { position: number }>(a: T, b: T) => a.position - b.position;

/**
 * The resource row as PostgREST returns it. Declared rather than inferred:
 * the nested select is now deep enough that supabase-js's query parser
 * gives up on the innermost array and hands back `any`, which noImplicitAny
 * then rejects. The columns here mirror the select string below —
 * change one, change both.
 */
type RawResource = {
  id: string;
  position: number;
  type: ResourceType;
  title: string;
  url: string;
  source_name: string;
  author: string | null;
  youtube_video_id: string | null;
  duration_sec: number | null;
  est_size_mb: number | string | null;
  editor_note: string | null;
  health: "unchecked" | "ok" | "flaky" | "broken";
};

const BASE_SUMMARY_COLUMNS = `slug, title, summary, subject_tags, difficulty,
  estimated_weeks, estimated_hours, created_at, status, reviewed_by_name,
  reviewed_by_title, reviewed_on, modules ( id, nodes ( id ) )`;
const FACET_COLUMNS = `category, media_mix, has_free_cert, has_prereqs`;

/**
 * The category a roadmap falls back to before 0017 is applied.
 *
 * subject_tags[0] is what /learn used to filter on, and the four published
 * roadmaps happen to lead with a tag that maps cleanly. This is a bridge, not
 * a design: once the column exists it is read directly, and an unmapped tag
 * lands in the largest category rather than inventing a fifth.
 */
const CATEGORY_FROM_TAG: Record<string, RoadmapSummary["category"]> = {
  data: "data",
  analytics: "data",
  sql: "data",
  java: "software",
  programming: "software",
  backend: "software",
  marketing: "business",
  ecommerce: "business",
  advertising: "business",
  sales: "business",
  thinking: "judgement",
  "decision-making": "judgement",
  rationality: "judgement",
  git: "foundations",
  linux: "foundations",
  excel: "foundations",
  "command-line": "foundations",
  spreadsheets: "foundations",
};

/** A missing column: PostgREST 42703, or its own PGRST204 on a bad select. */
const isUnknownColumn = (error: { code?: string; message?: string }) =>
  error.code === "42703" ||
  error.code === "PGRST204" ||
  /column .* does not exist/i.test(error.message ?? "");

/**
 * Every published roadmap, for the catalogue.
 *
 * Selects 0017's facet columns and falls back to deriving them when the
 * migration has not been pasted yet. That fallback is not politeness: the
 * migrations in this repo are applied by hand, /learn is the public surface,
 * and a select naming a column that does not exist is a 400 for every visitor
 * until somebody notices. The catalogue degrades to slightly worse facets
 * instead of to a blank page.
 */
export async function listPublishedRoadmaps(): Promise<RoadmapSummary[]> {
  const supabase = createPublicClient();

  const run = (columns: string) =>
    retryRead(() => supabase.from("roadmaps").select(columns).order("title"));

  let facetsPresent = true;
  let result = await run(`${BASE_SUMMARY_COLUMNS}, ${FACET_COLUMNS}`);
  if (result.error && isUnknownColumn(result.error)) {
    console.warn(
      "[roadmaps] facet columns missing — apply 0017_catalogue_facets.sql. Falling back to tag-derived categories.",
    );
    facetsPresent = false;
    result = await run(BASE_SUMMARY_COLUMNS);
  }
  if (result.error) throw describeSupabaseError("listing published roadmaps", result.error);

  type Row = {
    slug: string;
    title: string;
    summary: string;
    subject_tags: string[] | null;
    difficulty: Roadmap["difficulty"];
    estimated_weeks: number | null;
    estimated_hours: number | null;
    created_at: string;
    status: RoadmapStatus;
    reviewed_by_name: string | null;
    reviewed_by_title: string | null;
    reviewed_on: string | null;
    modules: { id: string; nodes: { id: string }[] }[];
    category?: RoadmapSummary["category"];
    media_mix?: RoadmapSummary["mediaMix"];
    has_free_cert?: boolean;
    has_prereqs?: boolean;
  };

  return ((result.data ?? []) as unknown as Row[]).map((r) => {
    const tags = r.subject_tags ?? [];
    return {
      slug: r.slug,
      title: r.title,
      summary: r.summary,
      subjectTags: tags,
      difficulty: r.difficulty,
      estimatedWeeks: r.estimated_weeks,
      estimatedHours: r.estimated_hours,
      moduleCount: r.modules.length,
      nodeCount: r.modules.reduce((n, m) => n + m.nodes.length, 0),
      createdAt: r.created_at,
      status: r.status,
      reviewedByName: r.reviewed_by_name,
      reviewedByTitle: r.reviewed_by_title,
      reviewedOn: r.reviewed_on,
      category: facetsPresent
        ? (r.category ?? "data")
        : (tags.map((t) => CATEGORY_FROM_TAG[t]).find(Boolean) ?? "data"),
      // Without the column there is nothing to derive these from that would
      // not be a guess, so the facets they drive simply do not appear.
      mediaMix: facetsPresent ? (r.media_mix ?? "reading") : "reading",
      hasFreeCert: facetsPresent ? Boolean(r.has_free_cert) : false,
      hasPrereqs: facetsPresent ? Boolean(r.has_prereqs) : false,
    };
  });
}

/** One published roadmap, whole tree. Null when the slug is unknown or draft. */
export async function getRoadmap(slug: string): Promise<Roadmap | null> {
  const supabase = createPublicClient();

  const { data, error } = await retryRead(() =>
    supabase
      .from("roadmaps")
      .select(
        `id, slug, title, summary, subject_tags, difficulty, estimated_weeks,
         estimated_hours, license_note, status, reviewed_by_name, reviewed_by_title, reviewed_on,
         modules (
           id, position, title, week_range, objective, deliverable, est_hours,
           nodes (
             id, slug, position, title, summary, learning_objectives,
             why_today, common_mistake, principle, challenge, challenge_minutes,
             steps, faq, quiz,
             est_minutes, points, difficulty, is_optional,
             node_topics ( position, title, detail ),
             node_checks ( position, question, answer ),
             resources (
               id, position, type, title, url, source_name, author,
               youtube_video_id, duration_sec, est_size_mb, editor_note, health
             )
           )
         )`,
      )
      .eq("slug", slug)
      .maybeSingle(),
  );
  if (error) throw describeSupabaseError(`reading roadmap ${slug}`, error);
  if (!data) return null;

  return {
    id: data.id,
    slug: data.slug,
    title: data.title,
    summary: data.summary,
    subjectTags: data.subject_tags ?? [],
    difficulty: data.difficulty,
    estimatedWeeks: data.estimated_weeks,
    estimatedHours: data.estimated_hours,
    licenseNote: data.license_note,
    status: data.status,
    reviewedByName: data.reviewed_by_name,
    reviewedByTitle: data.reviewed_by_title,
    reviewedOn: data.reviewed_on,
    modules: data.modules
      .map((m) => ({
        id: m.id,
        position: m.position,
        title: m.title,
        weekRange: m.week_range,
        objective: m.objective,
        deliverable: m.deliverable,
        estHours: m.est_hours,
        nodes: m.nodes
          .map((n) => ({
            id: n.id,
            slug: n.slug,
            position: n.position,
            title: n.title,
            summary: n.summary,
            learningObjectives: n.learning_objectives ?? [],
            whyToday: n.why_today,
            commonMistake: n.common_mistake,
            principle: n.principle,
            challenge: n.challenge,
            challengeMinutes: n.challenge_minutes,
            authoredSteps: parseAuthoredSteps(n.steps, n.slug),
            faq: parseJsonbOrNull(n.faq, faqSchema, n.slug, "faq"),
            quiz: parseJsonbOrNull(n.quiz, quizSchema, n.slug, "quiz"),
            topics: ((n.node_topics ?? []) as NodeTopic[]).slice().sort(byPosition),
            checks: ((n.node_checks ?? []) as NodeCheck[]).slice().sort(byPosition),
            estMinutes: n.est_minutes,
            points: n.points,
            difficulty: n.difficulty,
            isOptional: n.is_optional,
            resources: (n.resources as RawResource[])
              .map((res) => ({
                id: res.id,
                position: res.position,
                type: res.type,
                title: res.title,
                url: res.url,
                sourceName: res.source_name,
                author: res.author,
                youtubeVideoId: res.youtube_video_id,
                durationSec: res.duration_sec,
                estSizeMb: res.est_size_mb === null ? null : Number(res.est_size_mb),
                editorNote: res.editor_note,
                health: res.health,
              }))
              .sort(byPosition),
          }))
          .sort(byPosition),
      }))
      .sort(byPosition),
  };
}

/**
 * How many curated links exist across published roadmaps.
 *
 * Exists so the homepage's "curated links" figure is derived rather than
 * typed in. A number in marketing copy drifts the moment content changes;
 * this one cannot.
 */
export async function countPublishedResources(): Promise<number> {
  const supabase = createPublicClient();
  const { count, error } = await supabase
    .from("resources")
    .select("id", { count: "exact", head: true });
  if (error) throw describeSupabaseError("counting resources", error);
  return count ?? 0;
}

/**
 * The names behind the material, most-used first.
 *
 * The homepage's source wall used to be a hardcoded list of famous logos.
 * Deriving it means the wall can only ever show places we genuinely link
 * to — and it stays true when curation changes. Names only, never logos:
 * a wordmark implies a relationship we do not have.
 */
export async function topSourceNames(limit = 8): Promise<string[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase.from("resources").select("source_name");
  if (error) throw describeSupabaseError("reading source names", error);

  const counts = new Map<string, number>();
  for (const r of data ?? []) {
    const n = (r.source_name ?? "").trim();
    if (n) counts.set(n, (counts.get(n) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([name]) => name);
}

export type ModuleSpineRow = { position: number; title: string; weekRange: string | null };

/**
 * Just the module list for one roadmap — position, title, week range.
 *
 * Exists so the homepage can show a real spine instead of a sentence saying
 * one exists. getRoadmap() would do it, but it pulls every node and every
 * resource underneath, which is a few hundred rows to render twenty bars.
 */
export async function listModules(slug: string): Promise<ModuleSpineRow[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("roadmaps")
    .select("modules ( position, title, week_range )")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw describeSupabaseError(`listing modules for ${slug}`, error);
  return ((data?.modules ?? []) as { position: number; title: string; week_range: string | null }[])
    .map((m) => ({ position: m.position, title: m.title, weekRange: m.week_range }))
    .sort((a, b) => a.position - b.position);
}

export type SampleResource = {
  title: string;
  sourceName: string;
  type: ResourceType;
  minutes: number | null;
  editorNote: string | null;
};

/**
 * A few real curated links, for showing what one looks like.
 *
 * Only rows that carry an editor note, because the note is the whole claim —
 * "checked by a person" is evidenced by the sentence a person wrote, and a
 * link without one would be the claim with the evidence cropped out.
 */
export async function sampleResources(limit = 3): Promise<SampleResource[]> {
  const supabase = createPublicClient();
  // Over-fetch, then keep one link per source. Ordered by added_at alone,
  // the first rows with notes are consecutive entries from the oldest
  // import's opening module — which put three Pro Git cards side by side on
  // the homepage as though the catalogue had one source. The sample exists
  // to show breadth, so breadth is what it selects for.
  const { data, error } = await supabase
    .from("resources")
    .select("title, source_name, type, duration_sec, editor_note")
    .not("editor_note", "is", null)
    .order("added_at")
    .limit(limit * 8);
  if (error) throw describeSupabaseError("sampling resources", error);
  const seen = new Set<string>();
  const rows = (data ?? []).filter((r) => {
    if (seen.has(r.source_name)) return false;
    seen.add(r.source_name);
    return true;
  });
  return rows.slice(0, limit).map((r) => ({
    title: r.title,
    sourceName: r.source_name,
    type: r.type,
    minutes: r.duration_sec ? Math.round(r.duration_sec / 60) : null,
    editorNote: r.editor_note,
  }));
}

export type SampleDay = {
  roadmapSlug: string;
  roadmapTitle: string;
  nodeSlug: string;
  dayNumber: number;
  totalDays: number;
  moduleTitle: string;
  title: string;
  principle: string | null;
  /** The day's OWN resources, those carrying an editor note, in order. */
  resources: SampleResource[];
};

/**
 * One real day, with its OWN resource.
 *
 * The homepage's "Here is one day" section used to hardcode the day number,
 * the title and the principle, and pair them with `sampleResources()` —
 * which returns the oldest rows in the whole table, ordered by added_at and
 * unrelated to any particular day. The result was a composite that had never
 * existed: a SQL window-functions day carrying the Data analyst day-3
 * principle and a Pro Git link. The section that exists to prove the
 * curation is coherent was the one page element assembled at random.
 *
 * So it is a query now. The day and the link come from the same row set and
 * cannot disagree, and if the roadmap is re-cut the number moves with it.
 *
 * `dayNumber` is 1-based across the whole roadmap, which is what the reader
 * sees — nodes.position restarts inside each module, so the offset has to be
 * accumulated rather than read.
 */
export async function sampleDay(slug: string, dayNumber: number): Promise<SampleDay | null> {
  const supabase = createPublicClient();
  const { data, error } = await retryRead(() =>
    supabase
      .from("roadmaps")
      .select(
        `slug, title,
         modules ( position, title,
           nodes ( slug, position, title, principle,
             resources ( position, type, title, source_name, duration_sec, editor_note )
           )
         )`,
      )
      .eq("slug", slug)
      .maybeSingle(),
  );
  if (error) throw describeSupabaseError(`sampling a day from ${slug}`, error);
  if (!data) return null;

  // Flatten to the reader's ordering: modules in order, nodes in order.
  const days = (data.modules ?? [])
    .slice()
    .sort(byPosition)
    .flatMap((m) =>
      (m.nodes ?? [])
        .slice()
        .sort(byPosition)
        .map((n) => ({ moduleTitle: m.title, node: n })),
    );
  if (!days.length) return null;

  // Clamp rather than fail: a re-cut that shortens the roadmap should move
  // this section, not empty it.
  const index = Math.min(Math.max(dayNumber, 1), days.length) - 1;
  const day = days[index];
  if (!day) return null;
  const { moduleTitle, node } = day;

  const picked = ((node.resources ?? []) as Array<{
    position: number;
    type: ResourceType;
    title: string;
    source_name: string;
    duration_sec: number | null;
    editor_note: string | null;
  }>)
    .slice()
    .sort(byPosition)
    // The editor note is the whole claim these sections make, so only rows
    // that carry one qualify.
    .filter((r) => r.editor_note);

  return {
    roadmapSlug: data.slug,
    roadmapTitle: data.title,
    nodeSlug: node.slug,
    dayNumber: index + 1,
    totalDays: days.length,
    moduleTitle,
    title: node.title,
    principle: node.principle,
    resources: picked.map((r) => ({
      title: r.title,
      sourceName: r.source_name,
      type: r.type,
      minutes: r.duration_sec ? Math.round(r.duration_sec / 60) : null,
      editorNote: r.editor_note,
    })),
  };
}
