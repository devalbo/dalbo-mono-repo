import type { Context } from "#src/adapters/ports.ts";
import {
  type FilePath,
  type SlikNumber,
  type Timestamp,
  slikNumberSchema,
  defaultLabelsBlob,
  factId,
  type FactId,
  type Label,
  labelSchema,
  type DalboFacts,
  type FactOf,
  factOfSchema,
  FACTS,
  type StoredOf,
  type Agent,
} from "dalbo-facts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { checkAndWrite } from "#src/commands/signed/checkedWrites.ts";
import type { HasBefore } from "#src/commands/signed/signedCommand.ts";
import type { Made, SignedWith, Signing } from "#src/commands/signing.ts";
import type { WriteArgs } from "#src/commands/storeAccess.ts";
import { linesOf, slikNamedSchema } from "#src/pages/templates/slikShapes.ts";
import { boxFiles, boxFilesRefusal } from "#src/sliks/reads/boxes.ts";
import {
  type About,
  aboutOf,
  labelRefusal,
  type Relation,
  relationsOf,
  textAsked,
  type TxAsked,
  type TypedText,
} from "./txRefusals.ts";

export type { TxAsked } from "./txRefusals.ts";

/**
 * `dalbo sliks tx` (slice-012d, Design 1; contract, "What each command prints"): its refusals in
 * the contract's order, the first named alone and nothing written; then a message's rows, or one
 * message apiece for `--asks` to several, all in one write, each numbered under the store's held
 * write.
 */

const FACT = factOfSchema(FACTS);
type Fact = FactOf<DalboFacts>;

/** A message as sent: its number, whom it's to, the others asked too, and its relations. */
export interface Sent {
  readonly writer: Agent;
  readonly number: SlikNumber;
  readonly firstLine: ReturnType<typeof linesOf>["firstLine"];
  readonly at: Timestamp;
  readonly to: readonly Agent[];
  readonly also: readonly Agent[];
  readonly relations: readonly Relation[];
  readonly about: About | null;
}

/** Whom each message is to: one apiece for `--asks` to several, otherwise one message. */
const addresseesOf = ({ asks, to }: TxAsked): Many<readonly Agent[]> => {
  const [first, ...rest] = to;
  return asks && first !== undefined && rest.length > 0
    ? [[first], ...rest.map((one) => [one])]
    : [to];
};

/** The label a message that asks is given. */
const REQUEST = labelSchema.parse("request");

/** Who's sending, and when. */
type Writing = Pick<Signing, "me" | "at" | "repoId">;

/** One at least. */
type Many<T> = readonly [T, ...T[]];

/** Whether a message is a request (Design 1): direct, and asked, or answering nothing. */
const isRequest = (asked: TxAsked, to: readonly Agent[]): boolean =>
  to.length === 1 && !asked.forTheRecord && (asked.asks || asked.re.length === 0);

/** The whole message highlighted about what `--about` names (answer 19); none without it. */
const highlightOf = (about: About | null, atTime: Timestamp, slikId: FactId): readonly Fact[] =>
  about === null
    ? []
    : [
        FACT.parse({
          type: "slikHighlighted",
          atTime,
          slikId,
          highlightedText: null,
          aboutKind: about.kind,
          aboutId: about.id,
        }),
      ];

/** A message's rows: written, to each, its labels at entry, its relations, and what it's about. */
const factsOf = async (
  { me, at, repoId }: Writing,
  asked: TxAsked & { readonly text: TypedText },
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
  const labelled = async (label: Label) => {
    const labelsBlob = await defaultLabelsBlob();
    return FACT.parse({
      type: "rowLabelled",
      atTime: at,
      aboutKind: "slikWritten",
      aboutId: slikId,
      label,
      labelsBlob,
      labelledAtEntry: true,
      labelledBecause: null,
    });
  };
  const labels = [
    ...(isRequest(asked, sent.to) ? [REQUEST] : []),
    ...(asked.label === null ? [] : [asked.label]),
  ];
  const labelledRows = await Promise.all(labels.map((label) => labelled(label)));
  return [
    written,
    ...sent.to.map((toAgent) =>
      FACT.parse({ type: "slikAddressedTo", atTime: at, slikId, toAgent }),
    ),
    ...labelledRows,
    ...sent.relations.map(({ relation, of }) =>
      FACT.parse({ type: "slikRelatesTo", atTime: at, slikId, toSlikId: of.id, relation }),
    ),
    ...highlightOf(sent.about, at, slikId),
  ];
};

/** What the checks found, each refusal passed: the text, the messages there, what's named. */
interface Checked {
  readonly text: TypedText;
  readonly written: readonly StoredOf<DalboFacts, "slikWritten">[];
  readonly relations: readonly Relation[];
  readonly about: About | null;
}

/** What `tx` reads: the messages there, and the slices one may be about; and first, the boxes' files. */
type TxRead = HasBefore<About["kind"], Awaited<ReturnType<typeof boxFiles>>>;

/** Every refusal, in the contract's order, the first named alone (Design 1). */
const checked = (
  { who: { me, repoId }, rows, first: files }: TxRead,
  asked: TxAsked,
): CommandResult<Checked> => {
  const text = textAsked(asked, me);
  if (!text.success) return text;
  const written = rows.list("slikWritten");
  const relations = relationsOf(asked, written, me);
  if (!relations.success) return relations;
  const about = aboutOf(rows, repoId, asked.about);
  if (!about.success) return about;
  const box = boxFilesRefusal(
    files,
    written.map((row) =>
      slikNamedSchema.parse({ writer: row.writtenByAgent, number: row.slikNumber }),
    ),
  );
  if (box !== null) return box;
  const label = labelRefusal(asked.label);
  if (label !== null) return label;
  return succeeded({ text: text.data, written, relations: relations.data, about: about.data });
};

/** The facts of every message sent, each numbered after its writer's last. */
const making = async (
  asked: TxAsked,
  { text, written, relations, about }: Checked,
  writing: Writing,
): Promise<Made<readonly Sent[]>> => {
  const { me, at } = writing;
  const highest = Math.max(
    0,
    ...written.filter((row) => String(row.writtenByAgent) === me).map((row) => row.slikNumber),
  );
  const sentTo = (to: readonly Agent[], after: ReturnType<Many<Sent>["indexOf"]>): Sent => ({
    writer: me,
    number: slikNumberSchema.parse(highest + after + 1),
    firstLine: linesOf(text).firstLine,
    at,
    to,
    also: asked.asks ? asked.to.filter((one) => !to.includes(one)) : [],
    relations,
    about,
  });
  const [first, ...rest] = addresseesOf(asked);
  const one = sentTo(first, 0);
  const others = rest.map((to, before) => sentTo(to, before + 1));
  const withText = { ...asked, text };
  const [head, ...tail] = await factsOf(writing, withText, one);
  const more = await Promise.all(others.map((each) => factsOf(writing, withText, each)));
  return { facts: [head, ...tail, ...more.flat()], extra: [one, ...others] };
};

/** `dalbo sliks tx`: the messages sent, each as written, or the first refusal, nothing written. */
export const sendSliks = (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  asked: TxAsked,
): Promise<CommandResult<SignedWith<readonly Sent[]>>> =>
  checkAndWrite(
    ctx,
    { from, args },
    {
      kinds: ["slikWritten", "sliceAdded"],
      // The boxes' files before the rows, as every read lists them (slice-033, C20).
      first: ({ root }) => boxFiles(ctx, root),
      check: (read) => Promise.resolve(checked(read, asked)),
      make: (found, writing) => making(asked, found, writing),
    },
  );
