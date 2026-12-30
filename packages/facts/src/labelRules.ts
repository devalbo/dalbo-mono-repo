import { type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import type { RowGiven } from "#src/basics/rowRefused.ts";
import { type BecauseFreeText, becauseFreeTextSchema } from "#src/kinds/brands.ts";
import { labelSchema, type Label } from "#src/repoLists/listWords.ts";
import { type RowKind, rowKindSchema } from "#src/kinds/lists.ts";
import { rulesOf } from "#src/repoLists/labels.ts";
import type { Agent } from "./sliceSchema.ts";

/**
 * A label's rules, held (slice-012c, Design 1a and Design 7, B; amendment I2): `on` and `because`,
 * pure over the fact, by `checkFacts` at every write, an import's included; `by` and `ALREADY_SAID`,
 * which need the store's rows, by every writer of a `rowLabelled` before it writes (`label`), never at
 * import or copy, which keep rows as written.
 */

/** Why a `rowLabelled` is refused: the codes `label`'s catalog entry names. */
export type LabelRefusalCode =
  | "LABEL_NOT_HERE"
  | "LABEL_NOT_YOURS"
  | "REASON_NEEDED"
  | "REASON_NOT_TAKEN"
  | "ALREADY_SAID";

/** A `rowLabelled` its label's rules don't take: said as it is, the writer's to put right. */
export class LabelRefused extends Error {
  readonly code: LabelRefusalCode;
  readonly label: Label;
  constructor(code: LabelRefusalCode, label: Label, why: ShownWords) {
    super(`${label}: ${why}`);
    this.name = "LabelRefused";
    this.code = code;
    this.label = label;
  }
}

/** What of a `rowLabelled` its rules are checked against. */
export interface Labelling {
  readonly label: Label;
  readonly aboutKind: RowKind;
  readonly labelledBecause: BecauseFreeText | null;
}

const labellingSchema = z.looseObject({
  type: z.literal("rowLabelled"),
  label: labelSchema,
  aboutKind: rowKindSchema,
  labelledBecause: becauseFreeTextSchema.nullable(),
});

/** `on` and `because`: the refusal of a labelling its rules don't take, or null. */
export const labelRefusal = ({
  label,
  aboutKind,
  labelledBecause,
}: Labelling): LabelRefused | null => {
  const rules = rulesOf(label);
  if (rules.on !== "any" && !rules.on.includes(aboutKind)) {
    return new LabelRefused(
      "LABEL_NOT_HERE",
      label,
      shownWords(`it's put on ${rules.on.join(", ")}, not a ${aboutKind}`),
    );
  }
  if (rules.because === "needed" && labelledBecause === null) {
    return new LabelRefused("REASON_NEEDED", label, shownWords("it needs a reason: say why"));
  }
  if (rules.because === "none" && labelledBecause !== null) {
    return new LabelRefused(
      "REASON_NOT_TAKEN",
      label,
      shownWords("it takes no reason: give it without one"),
    );
  }
  return null;
};

/** `checkFacts`' part: a `rowLabelled` its `on` or `because` refuses, thrown; any other fact, passed. */
export const checkLabelled = (fact: RowGiven): void => {
  const labelling = labellingSchema.safeParse(fact);
  const refused = labelling.success ? labelRefusal(labelling.data) : null;
  if (refused !== null) throw refused;
};

/** Why `fact`, a `rowLabelled`, isn't taken by its `on` or `because`, said as it is; else null. */
export const labelledWhy = (fact: RowGiven): ShownWords | null => {
  const labelling = labellingSchema.safeParse(fact);
  const refused = labelling.success ? labelRefusal(labelling.data) : null;
  return refused === null ? null : shownWords(refused.message);
};

/** One of an agent's labels already on the row, in the order written. */
export interface Said {
  readonly label: Label;
  readonly labelledBecause: BecauseFreeText | null;
  readonly author: Agent;
}

const sameAs = (said: Said, { label, labelledBecause }: Labelling): boolean =>
  said.label === label && said.labelledBecause === labelledBecause;

/**
 * The labels one standing is kept over (cl-albo1 msg 480): the three responses, one group, so an
 * agent gives one of them once (R11); any other label, as `status`, a group of its own, so it never
 * stands in place of a response, nor a response in place of it.
 */
export const RESPONSES: readonly Label[] = ["accepted", "declined", "questioned"].map((raw) =>
  labelSchema.parse(raw),
);
const groupOf = (label: Label): readonly Label[] =>
  RESPONSES.includes(label) ? RESPONSES : [label];

/**
 * Where `agent` stands on the row in `label`'s group, `said` in the order written: its first of a
 * `once-per-agent` group, as a store holding two from before R11 has it (C1, cl-albo1 msg 527); its
 * latest of any other; or null.
 */
export const standingOf = (said: readonly Said[], agent: Agent, label: Label): Said | null => {
  const group = groupOf(label);
  const theirs = said.filter((one) => one.author === agent && group.includes(one.label));
  return (rulesOf(label).stands === "once-per-agent" ? theirs[0] : theirs.at(-1)) ?? null;
};

/** A second response's words: the one given, its reason, and the way on (R11; msg 527's nit). */
const respondedAlready = (agent: Agent, { label, labelledBecause }: Said): ShownWords =>
  shownWords(
    `${agent} has responded already, ${labelledBecause === null ? label : `${label}: ${labelledBecause}`}; a change of mind is a new message re it`,
  );

/** Who gives a label, and what it's judged by: whom the message is to, and the labels already on it, in the order written. */
interface LabelWriter {
  readonly agent: Agent;
  readonly addressees: readonly Agent[];
  readonly said: readonly Said[];
}

/**
 * `by` and `ALREADY_SAID`, before a writer writes: refused if only an addressee may give it and
 * `agent` isn't one; or if it's said already: any of its group (`once-per-agent`, R11: a change of
 * mind is a new message re it), the same label and because as `agent`'s standing
 * (`latest-per-agent`), or among its labels on the row (`each`).
 */
export const writerRefusal = (
  labelling: Labelling,
  { agent, addressees, said }: LabelWriter,
): LabelRefused | null => {
  const { label } = labelling;
  const rules = rulesOf(label);
  if (rules.by === "addressee" && !addressees.includes(agent)) {
    return new LabelRefused(
      "LABEL_NOT_YOURS",
      label,
      shownWords(`only an agent the message is to gives it, and ${agent} isn't one`),
    );
  }
  const standing = standingOf(said, agent, label);
  if (rules.stands === "once-per-agent" && standing !== null) {
    return new LabelRefused("ALREADY_SAID", label, respondedAlready(agent, standing));
  }
  const already = {
    "once-per-agent": false,
    "latest-per-agent": standing !== null && sameAs(standing, labelling),
    each: said.some((one) => one.author === agent && sameAs(one, labelling)),
  }[rules.stands];
  return already
    ? new LabelRefused("ALREADY_SAID", label, shownWords(`${agent} has said it already`))
    : null;
};
