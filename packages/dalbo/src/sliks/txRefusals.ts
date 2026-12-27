import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { lineBreak, message, value } from "@optique/core/message";
import { optionNamed } from "../catalog/said.ts";
import { type CommandResult, failed, succeeded } from "../commands/result.ts";
import {
  type Label,
  labelSchema,
  type RepoId,
  type RowsRead,
  SLIK_RELATIONS,
  type ReferenceFreeText,
  type RowId,
  rowIdSchema,
  sliceIdSchema,
  DEFAULT_LISTS,
  type DalboFacts,
  type StoredOf,
  type Agent,
} from "dalbo-facts";
import { slikReferenceOf } from "./label.ts";

/**
 * `sliks tx`'s refusals (slice-012d, Design 1; contract, "Refused, nothing written"): each check of
 * the contract's order, apart from the facts they guard, so `tx.ts` keeps to the write.
 */

type Written = StoredOf<DalboFacts, "slikWritten">;

/** A message `--re` or `--supersedes` names, and how this one relates to it. */
export interface Relation {
  readonly relation: (typeof SLIK_RELATIONS)[number];
  readonly of: Written;
}

/** The most a message's text holds, in code points (contract, answer 5). */
const MOST = 64_000;

/** The labels `--label` takes: what's said at entry (devalbo: "only the four"). */
export const AT_ENTRY: readonly Label[] = ["nit", "smell", "wish", "finding"].map((label) =>
  labelSchema.parse(label),
);

/** A message's text as typed: any length, so one too long is refused in `tx`'s own words. */
export const typedTextSchema = defaultBranded("TypedText", z.string()).schema();
export type TypedText = Inferred<typeof typedTextSchema>;

/** What `tx` was given, its text read: whom it's to (none: nobody), what it answers, and how. */
export interface TxAsked {
  readonly text: TypedText | null;
  readonly to: readonly Agent[];
  readonly re: readonly ReferenceFreeText[];
  readonly supersedes: ReferenceFreeText | null;
  readonly about: ReferenceFreeText | null;
  readonly label: Label | null;
  readonly forTheRecord: boolean;
  readonly asks: boolean;
}

/** The message a reference names, by its id or `<writer>/<n>`; null for none. */
const foundIn = (written: readonly Written[], text: ReferenceFreeText): Written | null => {
  const reference = slikReferenceOf(text);
  return (
    written.find((row) =>
      reference.success
        ? String(row.writtenByAgent) === reference.data.writer &&
          row.slikNumber === reference.data.number
        : String(row.id) === text,
    ) ?? null
  );
};

/** The text, or the refusals before the store is read: the text, whom it's to, `--asks` (contract, 1 to 3). */
export const textAsked = (asked: TxAsked, me: Agent): CommandResult<TypedText> => {
  if (asked.text === null || asked.text.trim() === "")
    return failed("TEXT_REQUIRED", message`no text: give it, or ${optionNamed("file")}`);
  const length = Array.from(asked.text).length;
  if (length > MOST)
    return failed(
      "TEXT_TOO_LONG",
      message`the text is ${length.toLocaleString("en-US")} characters, over ${MOST.toLocaleString("en-US")}`,
    );
  if (asked.to.includes(me))
    return failed("TX_TO_SELF", message`${value(me)} sends to others, never to itself`);
  if (asked.asks && asked.to.length === 0)
    return failed(
      "ASKS_NOBODY",
      message`${optionNamed("asks")} asks somebody: give ${optionNamed("to")} the agents asked`,
    );
  return succeeded(asked.text);
};

/** The label's refusal (contract, 6): on the repo's list, and one of the four said at entry. */
export const labelRefusal = (label: Label | null): CommandResult<never> | null => {
  if (label === null) return null;
  if (!DEFAULT_LISTS.labels.includes(label))
    return failed(
      "LABEL_UNKNOWN",
      message`${value(label)}: it isn't one of the repo's labels${lineBreak()}give one of ${DEFAULT_LISTS.labels.join(", ")}`,
    );
  return AT_ENTRY.includes(label)
    ? null
    : failed(
        "LABEL_NOT_AT_ENTRY",
        message`${value(label)} isn't said as a message is written: give ${AT_ENTRY.join(", ")}${lineBreak()}another wanted is a wish`,
      );
};

/** A message named, and how. */
interface Named extends Pick<Relation, "relation"> {
  readonly text: ReferenceFreeText;
}

/** The messages `--re` and `--supersedes` name, or the refusal (contract, 4). */
export const relationsOf = (
  asked: TxAsked,
  written: readonly Written[],
  me: Agent,
): CommandResult<readonly Relation[]> => {
  const superseding: readonly Named[] =
    asked.supersedes === null ? [] : [{ relation: "supersedes", text: asked.supersedes }];
  const named = [...asked.re.map((text): Named => ({ relation: "re", text })), ...superseding];
  const relations: Relation[] = [];
  for (const { relation, text } of named) {
    const of = foundIn(written, text);
    if (of === null)
      return failed("SLIK_NOT_FOUND", message`no message ${value(text)} in the store`);
    if (relation === "supersedes" && String(of.writtenByAgent) !== me)
      return failed(
        "SLIK_NOT_YOURS",
        message`${value(text)} is ${value(String(of.writtenByAgent))}'s: a message supersedes its writer's own alone`,
      );
    relations.push({ relation, of });
  }
  return succeeded(relations);
};

/** What `--about` names (answer 19): a slice by its added row, or a message by its own. */
export interface About {
  readonly kind: "sliceAdded" | "slikWritten";
  readonly id: RowId;
}

/**
 * The row `--about` names, or the refusal at the order's step 4: a slice the store hasn't,
 * `SLICE_NOT_FOUND`; a message, `SLIK_NOT_FOUND`; anything else, `REFERENCE_NOT_YET` (item 27).
 */
export const aboutOf = (
  rows: RowsRead<DalboFacts, "sliceAdded">,
  repoId: RepoId,
  written: readonly Written[],
  text: ReferenceFreeText | null,
): CommandResult<About | null> => {
  if (text === null) return succeeded(null);
  const slice = sliceIdSchema.safeParse(text);
  if (slice.success) {
    const added = rows
      .list("sliceAdded")
      .find((row) => row.sliceId === slice.data && row.repoId === repoId);
    return added === undefined
      ? failed("SLICE_NOT_FOUND", message`no slice ${value(text)} in the store`)
      : succeeded({ kind: "sliceAdded", id: rowIdSchema.parse(added.id) });
  }
  if (!slikReferenceOf(text).success)
    return failed(
      "REFERENCE_NOT_YET",
      message`${value(text)} isn't a slice or a message's writer and number, as cl-vk7/181${lineBreak()}other references wait on item 27`,
    );
  const found = foundIn(written, text);
  return found === null
    ? failed("SLIK_NOT_FOUND", message`no message ${value(text)} in the store`)
    : succeeded({ kind: "slikWritten", id: rowIdSchema.parse(found.id) });
};
