import { lineBreak, message, value } from "@optique/core/message";
import type { Context } from "../adapters/ports.ts";
import { filePathSchema } from "../adapters/ports.ts";
import { optionNamed } from "../catalog/said.ts";
import { type CommandResult, failed, succeeded } from "../commands/result.ts";
import type { Signing } from "../commands/signing.ts";
import { storeFolderOf } from "../commands/storeAccess.ts";
import {
  type Label,
  type ReferenceFreeText,
  type RowId,
  rowIdSchema,
  sliceIdSchema,
  slikNumberSchema,
} from "../facts/kinds/brands.ts";
import { DEFAULT_LISTS } from "../facts/kinds/lists.ts";
import { jsonRootIn } from "../facts/layout/configRead.ts";
import type { DalboFacts, StoredOf } from "../facts/schema.ts";
import type { Agent } from "../facts/sliceSchema.ts";
import { messagePageOf } from "../pages/paths.ts";
import { slikReferenceOf } from "./label.ts";

/**
 * `sliks tx`'s refusals (slice-012d, Design 1; contract, "Refused, nothing written"): each check of
 * the contract's order, apart from the facts they guard, so `tx.ts` keeps to the write.
 */

type Written = StoredOf<DalboFacts, "slikWritten">;

/** A message `--re` or `--supersedes` names, and how this one relates to it. */
export interface Relation {
  readonly relation: string;
  readonly of: Written;
}

/** The most a message's text holds, in code points (contract, answer 5). */
const MOST = 64_000;

/** The labels `--label` takes: what's said at entry (devalbo: "only the four"). */
export const AT_ENTRY: readonly string[] = ["nit", "smell", "wish", "finding"];

/** What `tx` was given, its text read: whom it's to (none: nobody), what it answers, and how. */
export interface TxAsked {
  readonly text: string | null;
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

/** A number with commas, as the contract writes a length. */
const counted = (n: number): string => n.toLocaleString("en-US");

/** The text, or the refusals before the store is read: the text, whom it's to, `--asks` (contract, 1 to 3). */
export const textAsked = (asked: TxAsked, me: Agent): CommandResult<string> => {
  if (asked.text === null || asked.text.trim() === "")
    return failed("TEXT_REQUIRED", message`no text: give it, or ${optionNamed("file")}`);
  const length = Array.from(asked.text).length;
  if (length > MOST)
    return failed(
      "TEXT_TOO_LONG",
      message`the text is ${counted(length)} characters, over ${counted(MOST)}`,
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

/** The messages `--re` and `--supersedes` name, or the refusal (contract, 4). */
export const relationsOf = (
  asked: TxAsked,
  written: readonly Written[],
  me: Agent,
): CommandResult<readonly Relation[]> => {
  const named = [
    ...asked.re.map((text) => ({ relation: "re", text })),
    ...(asked.supersedes === null ? [] : [{ relation: "supersedes", text: asked.supersedes }]),
  ];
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

/**
 * Whether the writer's box is imported (Design 1, "Imported," defined): no `msg-<N>.md` under the
 * JSON store's root with no row for it. No JSON store, or no box, is taken.
 */
export const boxRefusal = async (
  ctx: Context,
  { me, root }: Signing,
  written: readonly Written[],
): Promise<CommandResult<never> | null> => {
  const jsonRoot = jsonRootIn((await ctx.facts.look(await storeFolderOf(ctx, root))).config);
  if (jsonRoot === null) return null;
  const box = filePathSchema.parse(
    `${jsonRoot}/${messagePageOf(me, slikNumberSchema.parse(1)).replace(/\/msg-1\.md$/u, "")}`,
  );
  if (!(await ctx.files.exists(box))) return null;
  const numbers = (await ctx.files.list(box)).flatMap((path) => {
    const found = /msg-(?<n>\d+)\.md$/u.exec(path)?.groups?.["n"];
    return found === undefined ? [] : [Number(found)];
  });
  const missing = numbers
    .toSorted((a, b) => a - b)
    .find((n) => !written.some((row) => String(row.writtenByAgent) === me && row.slikNumber === n));
  return missing === undefined
    ? null
    : failed(
        "BOX_NOT_IMPORTED",
        message`${value(me)}'s box holds msg-${String(missing)}.md, and the store has no row for it${lineBreak()}its messages are imported first (slice-012f)`,
      );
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
export const aboutOf = async (
  { store, repoId }: Pick<Signing, "store" | "repoId">,
  written: readonly Written[],
  text: ReferenceFreeText | null,
): Promise<CommandResult<About | null>> => {
  if (text === null) return succeeded(null);
  const slice = sliceIdSchema.safeParse(text);
  if (slice.success) {
    const added = (await store.list("sliceAdded")).find(
      (row) => row.sliceId === slice.data && row.repoId === repoId,
    );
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
