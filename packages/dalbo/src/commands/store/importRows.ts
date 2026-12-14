import { csvRowsOf, csvTextSchema } from "../../facts/export/csv.ts";
import { type ZipName, zipNameSchema } from "../../facts/export/zip.ts";
import { fieldKindsOf, valueAs } from "../../facts/fieldKinds.ts";
import {
  type DalboFacts,
  FACTS,
  factIdSchema,
  type FactType,
  fieldNameSchema,
} from "../../facts/schema.ts";
import type { KeptOf } from "../../facts/store.ts";
import { type Agent, agentSchema } from "../../facts/sliceSchema.ts";
import { ANY_FACT, FACT_TYPES } from "../factsCopy.ts";
import { columnsOf } from "./export.ts";

/**
 * The rows of a zip `facts import` takes (slice-003a2d, Design 3): each kind's CSV read back as
 * rows, each with the id and the author it names, kept as given (slice-003a2a, Design 2), each cell
 * read as its field's kind; the check after (Design 5) finds any the store doesn't give back.
 */

/** The facts each author wrote, and how many rows of each kind there are. */
export interface ZipRows {
  readonly byAuthor: ReadonlyMap<Agent, readonly KeptOf<DalboFacts>[]>;
  readonly counts: readonly { readonly type: FactType<DalboFacts>; readonly count: number }[];
}

export type RowsRead =
  | { readonly is: "read"; readonly rows: ZipRows }
  | { readonly is: "refused"; readonly why: string };

const refused = (why: string): RowsRead => ({ is: "refused", why });

const AUTHOR = fieldNameSchema.parse("author");
const ID = fieldNameSchema.parse("id");

/** A kind's file read, each row a fact and its author; or why one isn't. */
const factsIn = (
  type: FactType<DalboFacts>,
  bytes: Uint8Array,
  into: Map<Agent, KeptOf<DalboFacts>[]>,
): string | null => {
  const name = `${type}.csv`;
  let text;
  try {
    text = csvTextSchema.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    return `${name} isn't UTF-8`;
  }
  const read = csvRowsOf(text, columnsOf(type));
  const kinds = fieldKindsOf(FACTS[type]);
  if (read.is === "refused") return `${name}: ${read.why}`;
  for (const [at, row] of read.rows.entries()) {
    const where = `${name}'s row ${String(at + 1)}`;
    const author = agentSchema.safeParse(row.get(AUTHOR));
    if (!author.success) return `${where} has no author an agent can be, so no store takes it`;
    const id = factIdSchema.safeParse(row.get(ID));
    if (!id.success) return `${where} has no id a fact's can be`;
    const fields = [...row]
      .filter(([column]) => column !== ID && column !== AUTHOR)
      .map(([column, cell]) => [column, valueAs(kinds.get(column), cell)]);
    const fact = ANY_FACT.safeParse({ type, ...Object.fromEntries(fields) });
    if (!fact.success) return `${where} isn't a ${type} dalbo writes`;
    const kept = { id: id.data, author: author.data, fact: fact.data };
    into.set(author.data, [...(into.get(author.data) ?? []), kept]);
  }
  return null;
};

/** Each kind's file read from the zip's files, every kind's there and no other's; or why not. */
export const rowsOf = (files: ReadonlyMap<ZipName, Uint8Array>): RowsRead => {
  const kinds = new Set(FACT_TYPES.map((type) => zipNameSchema.parse(`${type}.csv`)));
  const strange = [...files.keys()].find((name) => !kinds.has(name));
  if (strange !== undefined) return refused(`${strange} isn't a kind of dalbo's facts`);
  const byAuthor = new Map<Agent, KeptOf<DalboFacts>[]>();
  const counts = [];
  for (const type of FACT_TYPES) {
    const bytes = files.get(zipNameSchema.parse(`${type}.csv`));
    if (bytes === undefined) return refused(`it has no ${type}.csv`);
    const before = [...byAuthor.values()].flat().length;
    const why = factsIn(type, bytes, byAuthor);
    if (why !== null) return refused(why);
    counts.push({ type, count: [...byAuthor.values()].flat().length - before });
  }
  return { is: "read", rows: { byAuthor, counts } };
};
