import type { Context } from "../adapters/ports.ts";
import type { FilePath } from "../facts/basics/paths.ts";
import { type CommandResult, succeeded } from "../commands/result.ts";
import { type Made, type Signing, signAndWriteWith, type SignedWith } from "../commands/signing.ts";
import type { WriteArgs } from "../commands/storeAccess.ts";
import { type SlikNumber, type Timestamp, slikNumberSchema } from "../facts/kinds/brands.ts";
import { defaultLabelsBlob } from "../facts/kinds/files.ts";
import { factId } from "../facts/factId.ts";
import {
  type DalboFacts,
  type FactOf,
  factOfSchema,
  FACTS,
  type StoredOf,
} from "../facts/schema.ts";
import type { Agent } from "../facts/sliceSchema.ts";
import { linesOf, slikNamedSchema } from "../pages/sliks.ts";
import { boxFiles, boxFilesRefusal } from "./reads/boxes.ts";
import {
  type About,
  aboutOf,
  labelRefusal,
  type Relation,
  relationsOf,
  textAsked,
  type TxAsked,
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
  readonly firstLine: string;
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

/** One at least. */
type Many<T> = readonly [T, ...T[]];

/** Whether a message is a request (Design 1): direct, and asked, or answering nothing. */
const isRequest = (asked: TxAsked, to: readonly Agent[]): boolean =>
  to.length === 1 && !asked.forTheRecord && (asked.asks || asked.re.length === 0);

/** The whole message highlighted about what `--about` names (answer 19); none without it. */
const highlightOf = (about: About | null, atTime: string, slikId: string): readonly Fact[] =>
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
    ...highlightOf(sent.about, at, slikId),
  ];
};

/** What the checks found, each refusal passed: the text, the messages there, what's named. */
interface Checked {
  readonly text: string;
  readonly written: readonly StoredOf<DalboFacts, "slikWritten">[];
  readonly relations: readonly Relation[];
  readonly about: About | null;
}

/** Every refusal, in the contract's order, the first named alone (Design 1). */
const checked = async (
  ctx: Context,
  signing: Signing,
  asked: TxAsked,
): Promise<CommandResult<Checked>> => {
  const text = textAsked(asked, signing.me);
  if (!text.success) return text;
  // The boxes' files before the rows, as every read lists them (slice-033, C20).
  const files = await boxFiles(ctx, signing.root);
  const written = await signing.store.list("slikWritten");
  const relations = relationsOf(asked, written, signing.me);
  if (!relations.success) return relations;
  const about = await aboutOf(signing, written, asked.about);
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

/** The facts of every message sent, or the first refusal, read under the held write. */
const making =
  (ctx: Context, asked: TxAsked) =>
  async (signing: Signing): Promise<CommandResult<Made<readonly Sent[]>>> => {
    const found = await checked(ctx, signing, asked);
    if (!found.success) return found;
    const { text, written, relations, about } = found.data;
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
      relations,
      about,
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
