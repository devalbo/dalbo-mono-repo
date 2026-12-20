import { lineBreak, message, value } from "@optique/core/message";
import type { Context, FilePath } from "../adapters/ports.ts";
import { type CommandResult, failed, succeeded } from "../commands/result.ts";
import { type Signed, signAndWrite } from "../commands/signing.ts";
import type { WriteArgs } from "../commands/storeAccess.ts";
import { everyEvoluOver } from "../commands/store/everyEvolu.ts";
import { defaultLabelsBlob } from "../facts/kinds/files.ts";
import {
  rowIdSchema,
  type Label,
  type ReferenceFreeText,
  type SlikNumber,
  slikNumberSchema,
} from "../facts/kinds/brands.ts";
import { DEFAULT_LISTS } from "../facts/kinds/lists.ts";
import { type DalboFacts, type FactOf, factOfSchema, FACTS } from "../facts/schema.ts";
import { type Agent, agentSchema } from "../facts/sliceSchema.ts";
import type { FactStore } from "../facts/store.ts";
import { type Labelling, type LabelRefused, labelRefusal, writerRefusal } from "./labelRules.ts";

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
  readonly reason: string | null;
}

/** The message's row, who it's to, and the labels on it, in the order written. */
const messageIn = async (store: FactStore<DalboFacts>, { writer, number }: SlikReference) => {
  const slik = (await store.list("slikWritten")).find(
    (row) => String(row.writtenByAgent) === writer && row.slikNumber === number,
  );
  if (slik === undefined) return null;
  const to = (await store.list("slikAddressedTo"))
    .filter((row) => String(row.slikId) === slik.id)
    .map((row) => agentSchema.parse(row.toAgent));
  const said = (await store.list("rowLabelled"))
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

/**
 * `dalbo label <slik> <label>` (slice-012c, Design 1 and 7): one `rowLabelled` on a message, by its
 * writer and number, after every rule its definition has: on the repo's list (`LABEL_UNKNOWN`), the
 * message there (`SLIK_UNKNOWN`), `on` and the reason (`labelRefusal`), then `by` and `ALREADY_SAID`
 * over the store's rows (`writerRefusal`). Its page is rendered again by the write. Evolu alone is
 * read with every author's database, as the pair's Evolu side is (`everyEvoluOver`): a message is
 * its writer's, in their database, and the runner labels it in their own.
 */
export const labelSlik = (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  asked: LabelAsked,
): Promise<CommandResult<Signed>> =>
  signAndWrite(
    { ...ctx, facts: everyEvoluOver(ctx.facts) },
    from,
    args,
    async ({ at, me, store }): Promise<CommandResult<FactOf<DalboFacts>>> => {
      const { reference, label } = asked;
      const named = `${reference.writer}/${String(reference.number)}`;
      if (!DEFAULT_LISTS.labels.includes(label)) {
        return failed(
          "LABEL_UNKNOWN",
          message`${value(named)}: ${value(label)}: it isn't one of the repo's labels${lineBreak()}give one of ${DEFAULT_LISTS.labels.join(", ")}`,
        );
      }
      const slik = await messageIn(store, reference);
      if (slik === null) {
        return failed(
          "SLIK_UNKNOWN",
          message`no message ${value(named)} in the store${lineBreak()}name one by its writer and number, as its page does`,
        );
      }
      const labelling: Labelling = {
        label,
        aboutKind: "slikWritten",
        labelledBecause: asked.reason,
      };
      const why = labelRefusal(labelling) ?? writerRefusal(labelling, me, slik.to, slik.said);
      if (why !== null) return refused(why, reference);
      return succeeded(
        FACT.parse({
          type: "rowLabelled",
          atTime: at,
          aboutKind: "slikWritten",
          aboutId: slik.id,
          label,
          labelsBlob: await defaultLabelsBlob(),
          labelledAtEntry: false,
          labelledBecause: asked.reason,
        }),
      );
    },
  );
