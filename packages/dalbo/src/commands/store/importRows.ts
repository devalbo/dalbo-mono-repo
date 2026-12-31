import { z } from "zod";
import { counted, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { csvRowsOf, csvTextSchema } from "#src/facts/export/csv.ts";
import { type ZipName, zipNameSchema } from "#src/facts/export/zip.ts";
import {
  fieldKindsOf,
  valueAs,
  type OldRow,
  type DalboFacts,
  FACTS,
  type FieldValue,
  type FactId,
  factIdSchema,
  type FactSchema,
  type FactType,
  type FactTypeName,
  factTypeNameSchema,
  fieldNameSchema,
  FACT_TYPES,
  type KeptOf,
  labelledWhy,
  type Agent,
  agentSchema,
} from "dalbo-facts";
import { OLD_FACTS, type Rewriter, rewriteOld, rowWhy } from "#src/facts/migrating/rewrite.ts";
import { ANY_FACT } from "#src/facts/anyFact.ts";

/**
 * The rows of a zip `facts import` takes (slice-003a2d, Design 3): each kind's CSV read back as
 * rows, each with the id and the author it names, kept as given (slice-003a2a, Design 2), each cell
 * read as its field's kind; the check after (Design 5) finds any the store doesn't give back. A zip
 * from the version before slice-012c's is read with its kinds, and its rows rewritten as `facts
 * migrate` rewrites a store's (slice-012c, R8; round 7, 24: "Rewrite on import").
 */

const rowCountSchema = counted("a kind's rows in a zip", z.int().nonnegative());
type RowCount = Inferred<typeof rowCountSchema>;

/** The facts each author wrote, and how many rows of each kind there are. */
export interface ZipRows {
  readonly byAuthor: ReadonlyMap<Agent, readonly KeptOf<DalboFacts>[]>;
  readonly counts: readonly { readonly type: FactType<DalboFacts>; readonly count: RowCount }[];
}

/** The rows read, and each old id's new one: none, but from an older dalbo's zip. */
export type RowsRead =
  | {
      readonly is: "read";
      readonly rows: ZipRows;
      readonly ids: ReadonlyMap<FactId, FactId>;
    }
  | { readonly is: "refused"; readonly why: ShownWords };

const refused = (why: ShownWords): RowsRead => ({ is: "refused", why });

const AUTHOR = fieldNameSchema.parse("author");
const ID = fieldNameSchema.parse("id");

/** A kind's schemas, by its name: this dalbo's, or the zip's older dalbo's. */
type Kinds = ReadonlyMap<FactTypeName, FactSchema>;
const kindsIn = (facts: Readonly<Record<keyof typeof FACTS, FactSchema>>): Kinds =>
  new Map(Object.entries(facts).map(([type, schema]) => [factTypeNameSchema.parse(type), schema]));
const CURRENT = kindsIn(FACTS);
const OLDER: Kinds = new Map([...kindsIn(OLD_FACTS)].filter(([type]) => type !== "slikRelatesTo"));

/** A row of a kind's file, its author an agent, and where it is, to name it. */
interface Placed {
  readonly row: OldRow & { readonly author: Agent };
  readonly where: ShownWords;
}

/** A kind's file read, each row with the id and author it names; or why one isn't. */
const rowsIn = (
  type: FactTypeName,
  schema: FactSchema,
  bytes: Uint8Array,
): readonly Placed[] | ShownWords => {
  const name = `${type}.csv`;
  let text;
  try {
    text = csvTextSchema.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    return shownWords(`${name} isn't UTF-8`);
  }
  const columns = ["id", "author", ...Object.keys(schema.shape)];
  const read = csvRowsOf(
    text,
    columns.map((raw) => fieldNameSchema.parse(raw)),
  );
  if (read.is === "refused") return shownWords(`${name}: ${read.why}`);
  const kinds = fieldKindsOf(schema);
  const rows: Placed[] = [];
  for (const [at, row] of read.rows.entries()) {
    const where = shownWords(`${name}'s row ${String(at + 1)}`);
    const author = agentSchema.safeParse(row.get(AUTHOR));
    if (!author.success)
      return shownWords(`${where} has no author an agent can be, so no store takes it`);
    const id = factIdSchema.safeParse(row.get(ID));
    if (!id.success) return shownWords(`${where} has no id a fact's can be`);
    const fields = [...row]
      .filter(([column]) => column !== ID && column !== AUTHOR)
      .map(([column, cell]): readonly [typeof column, FieldValue] => [
        column,
        valueAs(kinds.get(column), cell),
      ]);
    rows.push({
      row: { type, id: id.data, author: author.data, fields: Object.fromEntries(fields) },
      where,
    });
  }
  return rows;
};

/** Each of `kinds`' files read from the zip's files, every one there and no other's; or why not. */
const allIn = (
  files: ReadonlyMap<ZipName, Uint8Array>,
  kinds: Kinds,
): readonly Placed[] | ShownWords => {
  const names = new Set([...kinds.keys()].map((type) => zipNameSchema.parse(`${type}.csv`)));
  const strange = [...files.keys()].find((name) => !names.has(name));
  if (strange !== undefined) return shownWords(`${strange} isn't a kind of dalbo's facts`);
  const rows: Placed[] = [];
  for (const [type, schema] of kinds) {
    const bytes = files.get(zipNameSchema.parse(`${type}.csv`));
    if (bytes === undefined) return shownWords(`it has no ${type}.csv`);
    const read = rowsIn(type, schema, bytes);
    if (typeof read === "string") return read;
    rows.push(...read);
  }
  return rows;
};

/** A row as the fact it is, kept with its id and author, or null when it's no fact dalbo writes. */
const keptOf = ({ type, id, author, fields }: Placed["row"]): KeptOf<DalboFacts> | null => {
  const fact = ANY_FACT.safeParse({ type, ...fields });
  return fact.success ? { id, author, fact: fact.data } : null;
};

/** The rows, each author's, and each kind's count, in the schema's order. */
const zipRowsOf = (rows: readonly KeptOf<DalboFacts>[]): ZipRows => {
  const byAuthor = new Map<Agent, KeptOf<DalboFacts>[]>();
  for (const row of rows) byAuthor.set(row.author, [...(byAuthor.get(row.author) ?? []), row]);
  const counts = FACT_TYPES.map((type) => ({
    type,
    count: rows.filter(({ fact }) => fact.type === type).length,
  }));
  return { byAuthor, counts };
};

/** Each kind's file read from the zip's files, every kind's there and no other's; or why not. */
export const rowsOf = (files: ReadonlyMap<ZipName, Uint8Array>): RowsRead => {
  const read = allIn(files, CURRENT);
  if (typeof read === "string") return refused(read);
  const kept = [];
  for (const { row, where } of read) {
    const fact = keptOf(row);
    if (fact === null) return refused(shownWords(`${where} isn't a ${row.type} dalbo writes`));
    const why = labelledWhy(fact.fact);
    if (why !== null) return refused(shownWords(`${where}: ${why}`));
    kept.push(fact);
  }
  return { is: "read", rows: zipRowsOf(kept), ids: new Map() };
};

/**
 * The files of a zip from the version before slice-012c's read with its kinds, each row checked as
 * a row of its kind, then its old rows rewritten as `facts migrate` rewrites a store's, each with
 * its `migrated` label (slice-012c, R8; round 7, 24), one code path; or why not.
 */
export const olderRowsOf = async (
  files: ReadonlyMap<ZipName, Uint8Array>,
  by: Rewriter,
): Promise<RowsRead> => {
  const read = allIn(files, OLDER);
  if (typeof read === "string") return refused(read);
  for (const { row, where } of read) {
    const why = rowWhy(row) ?? labelledWhy({ type: row.type, ...row.fields });
    if (why !== null) return refused(shownWords(`${where}: ${why}`));
  }
  const rows = read.map(({ row }) => row);
  const rewrite = await rewriteOld(rows, by);
  const gone = new Set(rewrite.gone);
  // A row the rewrite leaves is one rowWhy read as this dalbo's kind, so it parses.
  const kept = rows
    .filter(({ id }) => !gone.has(id))
    .map(({ type, id, author, fields }) => ({
      id,
      author,
      fact: ANY_FACT.parse({ type, ...fields }),
    }));
  return { is: "read", rows: zipRowsOf([...kept, ...rewrite.written]), ids: rewrite.ids };
};
