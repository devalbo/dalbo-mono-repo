import { lineBreak, message, value } from "@optique/core/message";
import type { Context } from "#src/adapters/ports.ts";
import {
  type FilePath,
  defaultLabelsBlob,
  rowIdSchema,
  type Label,
  type ReferenceFreeText,
  type SlikNumber,
  slikNumberSchema,
  DEFAULT_LISTS,
  type DalboFacts,
  type BecauseFreeText,
  factOfSchema,
  FACTS,
  type Agent,
  agentSchema,
  type RowId,
  type RowsRead,
  type Labelling,
  type LabelRefused,
  labelRefusal,
  writerRefusal,
} from "dalbo-facts";
import { type CommandResult, failed, succeeded } from "#src/commands/result.ts";
import { checkAndWrite, type CheckedWrite } from "#src/commands/signed/checkedWrites.ts";
import type { Signed } from "#src/commands/signing.ts";
import type { WriteArgs } from "#src/commands/storeAccess.ts";

/** A fact as a store takes it, each field by its schema. */
const FACT = factOfSchema(FACTS);

/** A message, by its writer and number: `cl-vk7/181`, the one reference `label` takes (Design 1). */
export interface SlikReference {
  readonly writer: Agent;
  readonly number: SlikNumber;
}

const REFERENCE = /^(?<writer>[^/]+)\/(?<number>\d+)$/u;

/** A message's reference read, or refused: any other reference waits on item 27. */
export const slikReferenceOf = (text: ReferenceFreeText): CommandResult<SlikReference> => {
  const found = REFERENCE.exec(text)?.groups;
  const writer = agentSchema.safeParse(found?.["writer"]);
  const number = slikNumberSchema.safeParse(Number(found?.["number"]));
  return writer.success && number.success
    ? succeeded({ writer: writer.data, number: number.data })
    : failed(
        "REFERENCE_NOT_YET",
        message`${value(text)} isn't a message's reference, its writer and number, as cl-vk7/181${lineBreak()}a label on any other row waits on item 27: label a message`,
      );
};

/** What `label` was given: the message, the label, and its reason, or none. */
export interface LabelAsked {
  readonly reference: SlikReference;
  readonly label: Label;
  readonly reason: BecauseFreeText | null;
}

/** The kinds a label is judged by. */
type LabelKind = "slikWritten" | "slikAddressedTo" | "rowLabelled";
type LabelRows = RowsRead<DalboFacts, LabelKind>;

/** The message's row, who it's to, and the labels on it, in the order written. */
const messageIn = (rows: LabelRows, { writer, number }: SlikReference) => {
  const slik = rows
    .list("slikWritten")
    .find((row) => String(row.writtenByAgent) === writer && row.slikNumber === number);
  if (slik === undefined) return null;
  const to = rows
    .list("slikAddressedTo")
    .filter((row) => String(row.slikId) === slik.id)
    .map((row) => agentSchema.parse(row.toAgent));
  const said = rows
    .list("rowLabelled")
    .filter((row) => row.aboutKind === "slikWritten" && String(row.aboutId) === slik.id)
    .toSorted((one, other) => one.atTime.localeCompare(other.atTime))
    .flatMap((row) =>
      row.author === null
        ? []
        : [{ label: row.label, labelledBecause: row.labelledBecause, author: row.author }],
    );
  return { id: rowIdSchema.parse(slik.id), to, said };
};

/** A label's rules' refusal, said as `label` says it: naming the message. */
const refused = (why: LabelRefused, { writer, number }: SlikReference): CommandResult<never> =>
  failed(why.code, message`${value(`${writer}/${String(number)}`)}: ${why.message}`);

/** Every rule of the label's, in its definition's order: the message's id, or the first it breaks. */
const labelled = (
  rows: LabelRows,
  { reference, label, reason }: LabelAsked,
  me: Agent,
): CommandResult<RowId> => {
  const named = `${reference.writer}/${String(reference.number)}`;
  if (!DEFAULT_LISTS.labels.includes(label)) {
    return failed(
      "LABEL_UNKNOWN",
      message`${value(named)}: ${value(label)}: it isn't one of the repo's labels${lineBreak()}give one of ${DEFAULT_LISTS.labels.join(", ")}`,
    );
  }
  const slik = messageIn(rows, reference);
  if (slik === null) {
    return failed(
      "SLIK_UNKNOWN",
      message`no message ${value(named)} in the store${lineBreak()}name one by its writer and number, as its page does`,
    );
  }
  const labelling: Labelling = { label, aboutKind: "slikWritten", labelledBecause: reason };
  const why =
    labelRefusal(labelling) ??
    writerRefusal(labelling, { agent: me, addressees: slik.to, said: slik.said });
  return why === null ? succeeded(slik.id) : refused(why, reference);
};

/** Its one row, made once its rules let it. */
const labelling = (asked: LabelAsked): CheckedWrite<LabelKind, null, RowId, null> => ({
  kinds: ["slikWritten", "slikAddressedTo", "rowLabelled"],
  first: () => Promise.resolve(null),
  check: ({ rows, who: { me } }) => Promise.resolve(labelled(rows, asked, me)),
  make: async (aboutId, { at }) => {
    const labelsBlob = await defaultLabelsBlob();
    const fact = FACT.parse({
      type: "rowLabelled",
      atTime: at,
      aboutKind: "slikWritten",
      aboutId,
      label: asked.label,
      labelsBlob,
      labelledAtEntry: false,
      labelledBecause: asked.reason,
    });
    return { facts: [fact], extra: null };
  },
});

/**
 * `dalbo label <slik> <label>` (slice-012c, Design 1 and 7): one `rowLabelled` on a message, by its
 * writer and number, after every rule its definition has: on the repo's list (`LABEL_UNKNOWN`), the
 * message there (`SLIK_UNKNOWN`), `on` and the reason (`labelRefusal`), then `by` and `ALREADY_SAID`
 * over the store's rows (`writerRefusal`). Its page is rendered again by the write. Evolu is read
 * as its open gives it, every author's database (slice-030): a message is its writer's, in their
 * database, and the runner labels it in their own.
 */
export const labelSlik = async (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  asked: LabelAsked,
): Promise<CommandResult<Signed>> => {
  const written = await checkAndWrite(ctx, { from, args }, labelling(asked));
  return written.success ? succeeded(written.data.signed[0]) : written;
};
