import { timestampSchema, agentSchema } from "dalbo-facts";
import type { fieldNameSchema, FieldValue, Kinds, Timestamp } from "dalbo-facts";
import type { PageRow } from "dalbo-store-interface";
import { slikRowsOf } from "#src/pages/sliks.ts";
import type { SlikRows } from "#src/pages/sliks.ts";
import { rawRowOf } from "dalbo-facts/shared-test";
import type { z } from "zod";

/**
 * Rows of messages, built a row at a time for the query functions' tests (slice-012d, IF-01): each
 * message by a letter, its time by the minute, the rows as a store keeps them.
 */

/** A kind's row as it's typed, before its schema reads it. */
type Typed<Kind extends keyof Kinds> = z.input<Kinds[Kind]>;
type Agent = Typed<"slikSeen">["seenByAgent"];
type Label = Typed<"rowLabelled">["label"];
type Because = Typed<"rowLabelled">["labelledBecause"];
type Relation = Typed<"slikRelatesTo">["relation"];
type SlikNumber = Typed<"slikWritten">["slikNumber"];
type Letter = "A" | "B" | "C" | "D";
type Minute = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 20 | 21;

const VK7 = agentSchema.parse("cl-vk7");
const RV1 = agentSchema.parse("cl-rv1");
const ALBO1 = agentSchema.parse("cl-albo1");

const idOf = (letter: Letter): Typed<"slikSeen">["slikId"] => `${letter.repeat(21)}A`;
const at = (minute: Minute): Timestamp =>
  timestampSchema.parse(`2026-12-21T10:${String(minute).padStart(2, "0")}:00.000Z`);

/** A row's fields as a test gives them. */
type Fields = Readonly<Record<z.input<typeof fieldNameSchema>, FieldValue>>;

/** Each row's number, none given twice. */
const numbers = Array.from({ length: 10_000 }).keys();
const row = (type: keyof Kinds, author: Agent | null, fields: Fields): PageRow => ({
  ...rawRowOf(type, fields),
  type,
  id: `row${String(numbers.next().value).padStart(18, "0")}A`,
  author,
});

/** A message: its letter, writer, number, minute and whom it's to. */
const message = (
  letter: Letter,
  writer: Agent,
  slikNumber: SlikNumber,
  minute: Minute,
  to: readonly Agent[],
): readonly PageRow[] => [
  {
    ...row("slikWritten", writer, {
      writtenByAgent: writer,
      slikNumber,
      atTime: at(minute),
      slikText: `message ${letter}\n\nits body`,
    }),
    id: idOf(letter),
  },
  ...to.map((agent) =>
    row("slikAddressedTo", writer, { slikId: idOf(letter), toAgent: agent, atTime: at(minute) }),
  ),
];

/** `agent` saw message `letter` at `minute`. */
const seen = (letter: Letter, agent: Agent, minute: Minute): PageRow =>
  row("slikSeen", agent, { slikId: idOf(letter), seenByAgent: agent, atTime: at(minute) });

const labelling = (letter: Letter, agent: Agent, minute: Minute, fields: PageRow): PageRow =>
  row("rowLabelled", agent, {
    aboutKind: "slikWritten",
    aboutId: idOf(letter),
    atTime: at(minute),
    ...fields,
  });

/** `agent` labelled message `letter`, after it was written. */
const labelled = (
  letter: Letter,
  agent: Agent,
  label: Label,
  labelledBecause: Because,
  minute: Minute,
): PageRow => labelling(letter, agent, minute, { label, labelledBecause, labelledAtEntry: false });

/** Message `letter` labelled a request by its writer, as it was written. */
const asRequest = (letter: Letter, writer: Agent, minute: Minute): PageRow =>
  labelling(letter, writer, minute, {
    label: "request",
    labelledBecause: null,
    labelledAtEntry: true,
  });

/** A message as `message` makes it, labelled a request. */
const request = (...given: Parameters<typeof message>): readonly PageRow[] => {
  const [letter, writer, , minute] = given;
  return [...message(...given), asRequest(letter, writer, minute)];
};

/** Message `from` relates to message `onto`. */
const relates = (from: Letter, onto: Letter, relation: Relation, minute: Minute): PageRow =>
  row("slikRelatesTo", null, {
    slikId: idOf(from),
    toSlikId: idOf(onto),
    relation,
    atTime: at(minute),
  });

/** The rows, read as the pages read them. */
const rowsOf = (...rows: readonly (PageRow | readonly PageRow[])[]): SlikRows =>
  slikRowsOf(rows.flat());

export { ALBO1, asRequest, at, labelled, message, relates, request, rowsOf, RV1, seen, VK7 };
