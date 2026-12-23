import type { Kinds } from "../../../../src/facts/kinds/all.ts";
import { timestampSchema } from "../../../../src/facts/kinds/brands.ts";
import { agentSchema } from "../../../../src/facts/sliceSchema.ts";
import type { PageRow } from "../../../../src/facts/json/pages/pagesOfRows.ts";
import { slikRowsOf, type SlikRows } from "../../../../src/pages/sliks.ts";
import { rawRowOf } from "../../../helpers/kindRows.ts";

/**
 * Rows of messages, built a row at a time for the query functions' tests (slice-012d, IF-01): each
 * message by a letter, its time by the minute, the rows as a store keeps them.
 */

export const VK7 = agentSchema.parse("cl-vk7");
export const RV1 = agentSchema.parse("cl-rv1");
export const ALBO1 = agentSchema.parse("cl-albo1");

const idOf = (letter: string): string => `${letter.repeat(21)}A`;
export const at = (minute: number) =>
  timestampSchema.parse(`2026-12-21T10:${String(minute).padStart(2, "0")}:00.000Z`);

let made = 0;
const row = (
  type: keyof Kinds,
  author: string | null,
  fields: Record<string, unknown>,
): PageRow => {
  made += 1;
  return { ...rawRowOf(type, fields), type, id: `row${String(made).padStart(18, "0")}A`, author };
};
const keyed = (
  type: keyof Kinds,
  letter: string,
  author: string,
  fields: Record<string, unknown>,
) => ({
  ...row(type, author, fields),
  id: idOf(letter),
});

/** A message: its letter, writer, number, minute, text and whom it's to; labelled `request` when asked. */
export const message = (
  letter: string,
  writer: string,
  number: number,
  minute: number,
  to: readonly string[],
  { text = `message ${letter}\n\nits body`, request = false } = {},
): readonly PageRow[] => [
  keyed("slikWritten", letter, writer, {
    writtenByAgent: writer,
    slikNumber: number,
    atTime: at(minute),
    slikText: text,
  }),
  ...to.map((agent) =>
    row("slikAddressedTo", writer, { slikId: idOf(letter), toAgent: agent, atTime: at(minute) }),
  ),
  ...(request ? [labelled(letter, writer, "request", null, minute, true)] : []),
];

/** `agent` saw message `letter` at `minute`. */
export const seen = (letter: string, agent: string, minute: number): PageRow =>
  row("slikSeen", agent, { slikId: idOf(letter), seenByAgent: agent, atTime: at(minute) });

/** `agent` labelled message `letter`. */
export const labelled = (
  letter: string,
  agent: string,
  label: string,
  because: string | null,
  minute: number,
  atEntry = false,
): PageRow =>
  row("rowLabelled", agent, {
    aboutKind: "slikWritten",
    aboutId: idOf(letter),
    label,
    labelledBecause: because,
    labelledAtEntry: atEntry,
    atTime: at(minute),
  });

/** Message `from` relates to message `onto`. */
export const relates = (from: string, onto: string, relation: string, minute: number): PageRow =>
  row("slikRelatesTo", null, {
    slikId: idOf(from),
    toSlikId: idOf(onto),
    relation,
    atTime: at(minute),
  });

/** The rows, read as the pages read them. */
export const rowsOf = (...rows: readonly (PageRow | readonly PageRow[])[]): SlikRows =>
  slikRowsOf(rows.flat());
