import { lineBreak, message, value } from "@optique/core/message";
import type { Context, FilePath } from "../adapters/ports.ts";
import { filePathSchema } from "../adapters/ports.ts";
import { optionNamed } from "../catalog/said.ts";
import { type CommandResult, failed, succeeded } from "../commands/result.ts";
import { type Made, type Signing, signAndWriteWith, type SignedWith } from "../commands/signing.ts";
import { storeFolderOf, type WriteArgs } from "../commands/storeAccess.ts";
import type { Label, ReferenceFreeText, SlikNumber, Timestamp } from "../facts/kinds/brands.ts";
import { slikNumberSchema } from "../facts/kinds/brands.ts";
import { defaultLabelsBlob } from "../facts/kinds/files.ts";
import { DEFAULT_LISTS } from "../facts/kinds/lists.ts";
import { jsonRootIn } from "../facts/layout/configRead.ts";
import { factId } from "../facts/factId.ts";
import {
  type DalboFacts,
  type FactOf,
  factOfSchema,
  FACTS,
  type StoredOf,
} from "../facts/schema.ts";
import type { Agent } from "../facts/sliceSchema.ts";
import { messagePageOf } from "../pages/paths.ts";
import { linesOf } from "../pages/sliks.ts";
import { slikReferenceOf } from "./label.ts";

/**
 * `dalbo sliks tx` (slice-012d, Design 1; contract, "What each command prints"): its refusals in
 * the contract's order, the first named alone and nothing written; then a message's rows, or one
 * message apiece for `--asks` to several, all in one write, each numbered under the store's held
 * write.
 */

const FACT = factOfSchema(FACTS);
type Fact = FactOf<DalboFacts>;
type Written = StoredOf<DalboFacts, "slikWritten">;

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
  readonly label: Label | null;
  readonly forTheRecord: boolean;
  readonly asks: boolean;
}

/** A message as sent: its number, whom it's to, the others asked too, and its relations. */
export interface Sent {
  readonly writer: Agent;
  readonly number: SlikNumber;
  readonly firstLine: string;
  readonly at: Timestamp;
  readonly to: readonly Agent[];
  readonly also: readonly Agent[];
  readonly relations: readonly { readonly relation: string; readonly of: Written }[];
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
const textAsked = (asked: TxAsked, me: Agent): CommandResult<string> => {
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
const labelRefusal = (label: Label | null): CommandResult<never> | null => {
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
const relationsOf = (
  asked: TxAsked,
  written: readonly Written[],
  me: Agent,
): CommandResult<Sent["relations"]> => {
  const named = [
    ...asked.re.map((text) => ({ relation: "re", text })),
    ...(asked.supersedes === null ? [] : [{ relation: "supersedes", text: asked.supersedes }]),
  ];
  const relations: Sent["relations"][number][] = [];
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
const boxRefusal = async (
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

/** Whom each message is to: one apiece for `--asks` to several, otherwise one message. */
const addresseesOf = ({ asks, to }: TxAsked): Many<readonly Agent[]> => {
  const [first, ...rest] = to;
  return asks && first !== undefined && rest.length > 0
    ? [[first], ...rest.map((one) => [one])]
    : [to];
};

/** One at least. */
type Many<T> = readonly [T, ...T[]];

/** Whether a message is a request (Design 1): direct, and asked, or answering nothing. */
const isRequest = (asked: TxAsked, to: readonly Agent[]): boolean =>
  to.length === 1 && !asked.forTheRecord && (asked.asks || asked.re.length === 0);

/** A message's rows: written, to each, its labels at entry, its relations. */
const factsOf = async (
  { me, at, repoId }: Signing,
  asked: TxAsked & { readonly text: string },
  sent: Sent,
): Promise<Many<Fact>> => {
  const written = FACT.parse({
    type: "slikWritten",
    repoId,
    atTime: at,
    writtenByAgent: me,
    slikNumber: sent.number,
    slikText: asked.text,
  });
  const slikId = await factId(written, me);
  const labelled = async (label: string) =>
    FACT.parse({
      type: "rowLabelled",
      atTime: at,
      aboutKind: "slikWritten",
      aboutId: slikId,
      label,
      labelsBlob: await defaultLabelsBlob(),
      labelledAtEntry: true,
      labelledBecause: null,
    });
  const labels = [
    ...(isRequest(asked, sent.to) ? ["request"] : []),
    ...(asked.label === null ? [] : [asked.label]),
  ];
  return [
    written,
    ...sent.to.map((toAgent) =>
      FACT.parse({ type: "slikAddressedTo", atTime: at, slikId, toAgent }),
    ),
    ...(await Promise.all(labels.map((label) => labelled(label)))),
    ...sent.relations.map(({ relation, of }) =>
      FACT.parse({ type: "slikRelatesTo", atTime: at, slikId, toSlikId: of.id, relation }),
    ),
  ];
};

/** The facts of every message sent, or the first refusal, read under the held write. */
const making =
  (ctx: Context, asked: TxAsked) =>
  async (signing: Signing): Promise<CommandResult<Made<readonly Sent[]>>> => {
    const asText = textAsked(asked, signing.me);
    if (!asText.success) return asText;
    const text = asText.data;
    const written = await signing.store.list("slikWritten");
    const relations = relationsOf(asked, written, signing.me);
    if (!relations.success) return relations;
    const box = await boxRefusal(ctx, signing, written);
    if (box !== null) return box;
    const label = labelRefusal(asked.label);
    if (label !== null) return label;
    const highest = Math.max(
      0,
      ...written
        .filter((row) => String(row.writtenByAgent) === signing.me)
        .map((row) => row.slikNumber),
    );
    const sentTo = (to: readonly Agent[], index: number): Sent => ({
      writer: signing.me,
      number: slikNumberSchema.parse(highest + index + 1),
      firstLine: linesOf(text).firstLine,
      at: signing.at,
      to,
      also: asked.asks ? asked.to.filter((one) => !to.includes(one)) : [],
      relations: relations.data,
    });
    const [first, ...rest] = addresseesOf(asked);
    const one = sentTo(first, 0);
    const others = rest.map((to, index) => sentTo(to, index + 1));
    const withText = { ...asked, text };
    const [head, ...tail] = await factsOf(signing, withText, one);
    const more = await Promise.all(others.map((each) => factsOf(signing, withText, each)));
    return succeeded({ facts: [head, ...tail, ...more.flat()], extra: [one, ...others] });
  };

/** `dalbo sliks tx`: the messages sent, each as written, or the first refusal, nothing written. */
export const sendSliks = (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  asked: TxAsked,
): Promise<CommandResult<SignedWith<readonly Sent[]>>> =>
  signAndWriteWith(ctx, from, args, making(ctx, asked));
