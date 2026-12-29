import { type Inferred, type ShownWords, shownWords, type shownWordsSchema } from "dalbo-brands";
import { z } from "zod";
import { type Label, labelSchema } from "#src/repoLists/listWords.ts";
import type { RowKind } from "#src/kinds/lists.ts";

/** The labels dalbo ships, which a repo's own list starts from, and each one's rules. */

/** Who may give a label: anyone, or only an agent the message it's on is to. */
export const labelBySchema = z.enum(["anyone", "addressee"]);
/** A label's because: never taken, taken, or needed. */
export const labelBecauseSchema = z.enum(["none", "optional", "needed"]);
/** Which of a label's rows stand: each; each agent's latest; or each agent's one (R11). */
export const labelStandsSchema = z.enum(["each", "latest-per-agent", "once-per-agent"]);

/**
 * A label's rules, fields of its definition, checked wherever a `rowLabelled` is written
 * (slice-012c, Design 1a; devalbo in `schema-review.md`: "Approve the four fields"): `on`, the kinds
 * of row it may be on, or any; `by`, who may give it; `because`; and `stands`.
 */
export interface LabelRules {
  readonly on: "any" | readonly RowKind[];
  readonly by: Inferred<typeof labelBySchema>;
  readonly because: Inferred<typeof labelBecauseSchema>;
  readonly stands: Inferred<typeof labelStandsSchema>;
}

/** The rules of every label before slice-012c's, and of one a repo defines with none of its own. */
export const ANY_LABEL: LabelRules = {
  on: "any",
  by: "anyone",
  because: "optional",
  stands: "each",
};

/** A label, as dalbo's list defines it: what it means, what a row with it is owed, and its rules. */
export interface LabelDefined extends LabelRules {
  readonly label: Label;
  readonly means: ShownWords;
  readonly expectsAnswer: boolean;
  readonly blocksAtEntry: boolean;
}

/** A label as the table below writes it: its word and what it means, and whatever isn't as most labels have it. */
interface LabelWritten extends Partial<Omit<LabelDefined, "label" | "means">> {
  readonly label: z.input<typeof labelSchema>;
  readonly means: z.input<typeof shownWordsSchema>;
}

const defined = ({ label, means, ...rest }: LabelWritten): LabelDefined => ({
  label: labelSchema.parse(label),
  means: shownWords(means),
  expectsAnswer: false,
  blocksAtEntry: false,
  ...ANY_LABEL,
  ...rest,
});

/** A receiver's response to a message it's to: on the message, its own, once (R11). */
const RESPONSE: Pick<LabelRules, "on" | "by" | "stands"> = {
  on: ["slikWritten"],
  by: "addressee",
  stands: "once-per-agent",
};

const MOVED =
  "why a slice moved, read from words: a migrated note's, as `StateReason` says for rows written new";
const RISK = "how risky a merge, or any work, reads to this reader; anybody's, each signed";
const SMELL = "a source of friction to come";

/** The labels, each as it's written. */
const WRITTEN: readonly LabelWritten[] = [
  { label: "observation", means: "something noticed" },
  { label: "comment", means: "words on another row" },
  { label: "decision", means: "an answer that settles something" },
  {
    label: "status",
    means:
      "what an agent is doing or waiting on, in its own words; the latest of each agent stands",
    stands: "latest-per-agent",
  },
  { label: "belief", means: "what an agent takes to be true, for others to see" },
  { label: "low-risk", means: RISK },
  { label: "medium-risk", means: RISK },
  { label: "high-risk", means: RISK },
  { label: "picked-up", means: MOVED },
  { label: "landed", means: MOVED },
  { label: "folded-into-another-slice", means: MOVED },
  { label: "parked", means: MOVED },
  { label: "waiting-on-a-dependency", means: MOVED },
  {
    label: "request",
    means:
      "a message that asks something of whoever it's to; put on as it's written, so one without it is owed no answer",
    expectsAnswer: true,
  },
  {
    label: "finding",
    means: "something noticed that its slice has to answer, of no kind below",
    expectsAnswer: true,
  },
  { label: "nit", means: "small, about something there already", expectsAnswer: true },
  { label: "smell", means: SMELL, expectsAnswer: true },
  { label: "process-smell", means: SMELL, expectsAnswer: true },
  { label: "code-smell", means: SMELL, expectsAnswer: true },
  { label: "brittleness-smell", means: SMELL, expectsAnswer: true },
  { label: "hole", means: "something the code does that no test holds", expectsAnswer: true },
  {
    label: "gap",
    means: "one plan has what the other lacks",
    expectsAnswer: true,
    blocksAtEntry: true,
  },
  {
    label: "mismatch",
    means: "two plans read one line differently",
    expectsAnswer: true,
    blocksAtEntry: true,
  },
  {
    label: "wish",
    means: "a feature asked for, or a fix: something somebody wants to be so",
    expectsAnswer: true,
  },
  { label: "upstream-issue", means: "a fault in something depended on", expectsAnswer: true },
  {
    label: "migrated",
    means:
      "a row a migration rewrote from an older one, its because naming the old row and the migration",
    because: "needed",
  },
  {
    label: "accepted",
    means: "a receiver takes the message's task or premise",
    ...RESPONSE,
    because: "none",
  },
  {
    label: "declined",
    means: "a receiver won't take the message's task or premise, and says why",
    ...RESPONSE,
    because: "needed",
  },
  {
    label: "questioned",
    means: "something in the message is unclear to its receiver",
    ...RESPONSE,
    because: "optional",
  },
];

/**
 * The labels dalbo ships (`docs/guide/data/said-about-rows.md`, The labels): one table, from which
 * the enum and `defaults/labels.json` both come, the file by `schemas:generate`.
 */
export const DEFAULT_LABELS: readonly LabelDefined[] = WRITTEN.map((label) => defined(label));

/** A label's rules: dalbo's definition's, or `ANY_LABEL`'s for a label dalbo doesn't define. */
export const rulesOf = (word: Label): LabelRules =>
  DEFAULT_LABELS.find(({ label }) => label === word) ?? ANY_LABEL;
