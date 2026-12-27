import { z } from "zod";
import { CODE_LANGUAGES, type CodeLanguageKey } from "./account";

/**
 * Phase 5 Part B: authored rich steps (nodes.steps, migration 0030), seven
 * kinds total: the Git-&-GitHub-specific pair (command, turn — V2Step's
 * terminal card and V2Turn's richer "your turn"), plus the five Uni* kinds
 * (choose/find/formula/number/write) that extend to other subjects — a
 * multiple-choice worked example, a find-it-in-a-source task, a spreadsheet
 * formula, a worked numeric answer, and a fill-in-the-template sentence.
 * All seven are distinct from the six generic kinds lib/steps.ts derives
 * automatically from a day's existing fields.
 *
 * Both the importer (scripts/import-roadmap.mjs, Node) and the app
 * (apps/web, Next) read this from the one place, so a shape neither side
 * invented independently is what ends up in nodes.steps.
 */

/** One line of a terminal card: `$ git status`, or a highlighted line of
 *  output ("look for this"). Plain strings for ordinary lines keep the
 *  common case simple; the object form is only for the rare line that
 *  needs the pill. */
const terminalLine = z.union([
  z.string(),
  z.object({ text: z.string(), highlight: z.string().optional() }),
]);

export const commandStepSchema = z.object({
  kind: z.literal("command"),
  /** The step's own heading — "Ask Git what it sees". */
  title: z.string().min(1),
  /** "Type this" (V2Step) / "Start with this" (V2Turn). */
  promptLabel: z.string().min(1).default("Type this"),
  command: z.string().min(1),
  outputLabel: z.string().min(1).default("You should see"),
  output: z.array(terminalLine).min(1),
  /** The plain white card under the terminal — what the output means. */
  note: z.string().optional(),
});

export const turnStepSchema = z.object({
  kind: z.literal("turn"),
  /** "About 5 minutes" — V2Turn's own eyebrow, replacing "Step N". */
  timeLabel: z.string().min(1),
  title: z.string().min(1),
  body: z.string().optional(),
  /** "Start with this" terminal card — optional: a turn step need not
   *  open with a command. */
  startCommands: z.array(terminalLine).optional(),
  /** The plain paragraph after the terminal card, e.g. "Then add the
   *  file, commit it, and run `git log --oneline`." */
  thenText: z.string().optional(),
  doneWhenText: z.string().min(1),
  doneWhenExample: z.array(terminalLine).optional(),
  doneWhenNote: z.string().optional(),
  /** The CTA's own words — "My log shows two lines", not "Continue". */
  ctaLabel: z.string().min(1),
});

/** A label/value row — "What you know" (choose), "The deal" (number). */
const fact = z.object({ label: z.string().min(1), value: z.string().min(1) });

/**
 * Desktop-only "your work" panel (CHANGES.md item 6, DeskUniChoose/Find/
 * Formula/Write + UniDeskStep's aside) — each Uni* kind's own illustration
 * of the scenario, not derived from the step's own fields. Phone never
 * renders one (layout: phone below 1024px, desktop from 1024px).
 *
 * Four panel kinds, not five: the mockups' cap table (number) and claim
 * line-list (find) are the same shape — a small running table with one
 * highlighted new row — so they share `tableRows` rather than each
 * getting a bespoke variant. Dot positions in `dotGrid` are NOT hand
 * authored (the mockup's literal pixel layout would be fragile to type
 * out by hand); the renderer lays out `total` dots and colours the first
 * `dotCount` of each legend entry in order, which reproduces the same
 * reading ("1 real positive, ~10 false positives, the rest negative")
 * without requiring per-dot coordinates in content.
 */
const tableRow = z.object({
  cells: z.array(z.string().min(1)).min(1),
  highlight: z.boolean().optional(),
  badge: z.string().optional(),
});

export const dotGridPanelSchema = z.object({
  kind: z.literal("dotGrid"),
  title: z.string().min(1),
  subtitle: z.string().optional(),
  total: z.number().int().min(1),
  legend: z.array(z.object({ label: z.string().min(1), value: z.string().min(1), dotCount: z.number().int().min(0) })).min(1),
  footnote: z.string().optional(),
});

export const tableRowsPanelSchema = z.object({
  kind: z.literal("tableRows"),
  title: z.string().min(1),
  subtitle: z.string().optional(),
  columns: z.array(z.string().min(1)).min(1),
  rows: z.array(tableRow).min(1),
  totalRow: z.array(z.string().min(1)).optional(),
  note: z.string().optional(),
});

export const spreadsheetPanelSchema = z.object({
  kind: z.literal("spreadsheet"),
  title: z.string().min(1),
  subtitle: z.string().optional(),
  columnLabels: z.array(z.string().min(1)).min(1),
  rows: z.array(
    z.object({
      rowLabel: z.string().min(1),
      cells: z.array(z.string().min(1)).min(1),
      highlightCellIndex: z.number().int().min(0).optional(),
      highlightBadge: z.string().optional(),
    }),
  ).min(1),
  note: z.string().optional(),
});

/** Read-only, per the "build now vs. read-only" decision: no forecasts
 *  table yet, so this panel shows the one forecast just written and
 *  nothing it would take live storage to produce (no list across visits,
 *  no save, no due-date reminder). */
export const forecastLogPanelSchema = z.object({
  kind: z.literal("forecastLog"),
  title: z.string().min(1).default("Your forecast log"),
  subtitle: z.string().optional(),
  confidence: z.string().min(1),
  text: z.string().min(1),
  dueLabel: z.string().min(1),
  note: z.string().optional(),
});

export const panelSchema = z.discriminatedUnion("kind", [
  dotGridPanelSchema,
  tableRowsPanelSchema,
  spreadsheetPanelSchema,
  forecastLogPanelSchema,
]);

export const chooseStepSchema = z.object({
  kind: z.literal("choose"),
  title: z.string().min(1),
  factsLabel: z.string().min(1).default("What you know"),
  facts: z.array(fact).min(1),
  promptLabel: z.string().min(1).default("Pick one"),
  options: z.array(z.string().min(1)).min(2),
  /** Which option the "Right" tag and the green highlight land on. */
  correctIndex: z.number().int().min(0),
  /** The reasoning card under the options — not the correct option's own
   *  text, the "why" (e.g. the natural-frequencies arithmetic). */
  explanation: z.string().min(1),
  note: z.string().optional(),
  ctaLabel: z.string().min(1),
  panel: panelSchema.optional(),
}).refine((v) => v.correctIndex < v.options.length, {
  message: "correctIndex must index into options",
  path: ["correctIndex"],
});

export const findStepSchema = z.object({
  kind: z.literal("find"),
  title: z.string().min(1),
  sourceLabel: z.string().min(1),
  sourceTitle: z.string().min(1),
  sourceUrl: z.string().url(),
  /** Breadcrumb pills — "Index" -> "Diabetes, diabetic" -> "type 2". */
  lookUnder: z.array(z.string().min(1)).min(1).optional(),
  answerLabel: z.string().min(1).default("You should land on"),
  answerCode: z.string().min(1),
  answerText: z.string().min(1),
  note: z.string().optional(),
  ctaLabel: z.string().min(1),
  panel: panelSchema.optional(),
});

export const formulaStepSchema = z.object({
  kind: z.literal("formula"),
  title: z.string().min(1),
  /** The cells the formula reads — "B2 (sale amount)" -> "₹1,000" — so the
   *  result is derivable rather than asserted. Optional: a formula with no
   *  external inputs (a constant, a text function) doesn't need one. */
  inputsLabel: z.string().min(1).default("Inputs"),
  inputs: z.array(fact).optional(),
  /** "Type this in cell B7" — rendered in the same TerminalCard chrome as
   *  the command step, not a pixel-accurate spreadsheet grid: the mockup's
   *  grid is cosmetic, and reusing the existing dark card is both simpler
   *  and the teaching point survives — a formula, and what it resolves to. */
  cellLabel: z.string().min(1),
  formula: z.string().min(1),
  resultLabel: z.string().min(1).default("The cell should show"),
  resultValue: z.string().min(1),
  /** The "look for this" pill, if the result needs calling out. */
  resultHighlight: z.string().optional(),
  note: z.string().optional(),
  ctaLabel: z.string().min(1),
  panel: panelSchema.optional(),
});

export const numberStepSchema = z.object({
  kind: z.literal("number"),
  title: z.string().min(1),
  factsLabel: z.string().min(1).default("The deal"),
  facts: z.array(fact).min(1),
  /** The worked answer, shown as read-only rows — never a live input. This
   *  is the no-grading posture CLAUDE.md requires (no grading, no
   *  verification): a worked example to check your own arithmetic
   *  against, exactly like a check step reveals an answer rather than
   *  scoring one. */
  answersLabel: z.string().min(1).default("Your answer"),
  answers: z.array(fact).min(1),
  workingLabel: z.string().min(1).default("Check your working"),
  working: z.array(terminalLine).min(1),
  note: z.string().optional(),
  ctaLabel: z.string().min(1),
  panel: panelSchema.optional(),
});

export const writeStepSchema = z.object({
  kind: z.literal("write"),
  title: z.string().min(1),
  /** "I am __% sure that __ by __." */
  template: z.string().min(1),
  /** The filled-in worked example — static text, not a live textbox; same
   *  no-grading posture as the number step above. */
  example: z.string().min(1),
  /** Heading over the checklist. The default is the forecasting roadmap's
   *  own wording, so rows stored before this field existed read the same. */
  partsLabel: z.string().min(1).default("A forecast you can check has these parts"),
  /** The checklist under it — "A number" -> "70%", one row per part. */
  parts: z.array(fact).min(1),
  note: z.string().optional(),
  ctaLabel: z.string().min(1),
  panel: panelSchema.optional(),
});

/**
 * The DSA language switch (V2Dsa/DeskDsa, migration 0033) — the same code
 * sample in several languages, one highlighted "key line" that is the same
 * step in all of them. Infrastructure only: no DSA roadmap exists yet to
 * author a real one of these for (see migration 0033's own note) — the
 * schema and renderer are built and tested against synthetic fixtures, a
 * real pilot is a later, separate content-authoring task.
 */
const codeVariantSchema = z.object({
  language: z.enum(CODE_LANGUAGES.map((l) => l.key) as [CodeLanguageKey, ...CodeLanguageKey[]]),
  fileLabel: z.string().min(1),
  /** The full source, newline-joined — not split into {indent, text} pairs:
   *  that's a rendering concern (lib/steps.ts turns this into lines), and
   *  keeping the authored shape as plain text is what makes this content
   *  reviewable as actual code, not a markup structure. */
  code: z.string().min(1),
  /** A literal line of code (exact text, post-trim) highlighted in every
   *  language's listing — "it is the same step in all five languages." */
  highlightLine: z.string().optional(),
});

export const codeMultiStepSchema = z
  .object({
    kind: z.literal("codeMulti"),
    title: z.string().min(1),
    body: z.string().optional(),
    variants: z.array(codeVariantSchema).min(2),
    outputLabel: z.string().min(1).default("Run it. It should print"),
    outputCaption: z.string().optional(),
    output: z.string().min(1),
    note: z.string().optional(),
    ctaLabel: z.string().min(1),
  })
  .refine(
    (v) => new Set(v.variants.map((x) => x.language)).size === v.variants.length,
    { message: "each language may appear at most once in variants", path: ["variants"] },
  );

/**
 * The Decide step (V2Decide/V2DecideReveal/DeskDecide, design pack update
 * 3 §B): choose an option, explain why, then see a real case and compare.
 * For judgment roadmaps (startup finance, entrepreneurship) where there is
 * no right answer and no score — CLAUDE.md's no-grading rule applies here
 * exactly as it does to the other kinds, just across a two-part
 * interaction (lock in, then reveal) instead of a worked example shown
 * up front.
 *
 * Unlike every other kind, there is no `ctaLabel`: the two buttons
 * ("Lock in and see what happened", then "Next step") are fixed
 * interaction chrome, not bespoke per-step text.
 *
 * No real roadmap authors this yet — same position migration 0033's DSA
 * language switch shipped from: schema, storage and renderer built and
 * tested against synthetic fixtures, a real pilot (startup finance or
 * entrepreneurship) a later, separate content-authoring task. That gap
 * matters more here than it did for the DSA switch: `realCase` cannot be
 * filled with a placeholder to unblock shipping, the way code samples
 * could be — it is a named person or business with a real, checkable
 * source, same posture as every roadmap resource's own needs_verification
 * state (CLAUDE.md rule 2). Inventing one to ship this sooner is exactly
 * the thing that rule exists to stop.
 */
const decideOptionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  /** The one-line case FOR this option — "+ Protects the margin at once". */
  pro: z.string().min(1),
  /** The one-line case AGAINST it — "− Some buyers leave...". */
  con: z.string().min(1),
});

export const decideStepSchema = z
  .object({
    kind: z.literal("decide"),
    title: z.string().min(1),
    /** The white context card above the options — "You sell a spice
     *  blend online..." */
    scenario: z.string().min(1),
    options: z.array(decideOptionSchema).min(2).max(4),
    reasonPrompt: z.string().min(1).default("Why this one? One or two lines"),
    /** Required in full, never a placeholder — see this schema's own
     *  header comment. `outcome` is the 2-3 sentence "what happened"
     *  prose the reveal card shows; `who`/`chose` are short structured
     *  facts the renderer opens that prose with, not separately
     *  displayed fields of their own. */
    realCase: z.object({
      who: z.string().min(1),
      chose: z.string().min(1),
      outcome: z.string().min(1),
      sourceTitle: z.string().min(1),
      sourceUrl: z.string().url(),
    }),
    /** "Did your reason cover…" — 2-4 self-check prompts the learner ticks
     *  against their OWN reason, never graded against the content
     *  (CLAUDE.md: no grading). Persisted so "Change my answer" restores
     *  the ticks, same as the reason text. */
    coverChecklist: z.array(z.string().min(1)).min(2).max(4),
  })
  .refine((v) => new Set(v.options.map((o) => o.id)).size === v.options.length, {
    message: "each option id must be unique",
    path: ["options"],
  });

export const authoredStepSchema = z.discriminatedUnion("kind", [
  commandStepSchema,
  turnStepSchema,
  chooseStepSchema,
  findStepSchema,
  formulaStepSchema,
  numberStepSchema,
  writeStepSchema,
  codeMultiStepSchema,
  decideStepSchema,
]);
export const authoredStepsSchema = z.array(authoredStepSchema);

export type CommandStep = z.infer<typeof commandStepSchema>;
export type TurnStep = z.infer<typeof turnStepSchema>;
export type ChooseStep = z.infer<typeof chooseStepSchema>;
export type FindStep = z.infer<typeof findStepSchema>;
export type FormulaStep = z.infer<typeof formulaStepSchema>;
export type NumberStep = z.infer<typeof numberStepSchema>;
export type WriteStep = z.infer<typeof writeStepSchema>;
export type CodeMultiStep = z.infer<typeof codeMultiStepSchema>;
export type DecideOption = z.infer<typeof decideOptionSchema>;
export type DecideStep = z.infer<typeof decideStepSchema>;
export type AuthoredStep = z.infer<typeof authoredStepSchema>;

export type DotGridPanel = z.infer<typeof dotGridPanelSchema>;
export type TableRowsPanel = z.infer<typeof tableRowsPanelSchema>;
export type SpreadsheetPanel = z.infer<typeof spreadsheetPanelSchema>;
export type ForecastLogPanel = z.infer<typeof forecastLogPanelSchema>;
export type Panel = z.infer<typeof panelSchema>;
