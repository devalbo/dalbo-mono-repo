import {
  type OldRow,
  type Rewrite,
  type RewrittenRow,
  factId,
  fieldKindsOf,
  becauseFreeTextSchema,
  type Blob,
  labelSchema,
  slikIdSchema,
  timestampSchema,
  KINDS,
  type FactId,
  factIdSchema,
  factOfSchema,
  FACTS,
  type FactSchema,
  type FieldName,
  type Agent,
} from "dalbo-facts";
import { type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import type { MigrationName } from "dalbo-store-interface";

/**
 * Old rows rewritten into this dalbo's schema (slice-012c, Design 7, R8; one code path for
 * `facts migrate` on every store and `facts import` of an older export): each keeping its author
 * and time. A `slikWritten` loses `replacesSlikId`, and so gets a new id, its id hashing its
 * fields; one that had it gains a `slikRelatesTo` of `supersedes` (R12). A `slikAnswers` becomes a
 * `slikRelatesTo` of `re`. Then every row naming a changed id, by a field branded `SlikId` or
 * `RowId`, is rewritten with the new one, in time order, until none names an old id. Each row
 * written gets a `migrated` label, its time the row's, its author the migration's runner.
 */

/** A row that can't be written anew, nothing changed: of no kind any dalbo had; or signed by nobody, where a row written anew is signed as its author. */
export class RowNotRewritten extends Error {
  readonly row: OldRow;
  readonly why: "no-kind" | "no-author";
  constructor(row: OldRow, why: RowNotRewritten["why"]) {
    const said =
      why === "no-kind" ? "is of no kind any dalbo had" : "has no author, so can't be rewritten";
    super(`${row.type} ${row.id} ${said}`);
    this.name = "RowNotRewritten";
    this.row = row;
    this.why = why;
  }
}

/** Who runs the rewrite, which migration it is, and the labels' blob its `migrated` labels name. */
export interface Rewriter {
  readonly runner: Agent;
  readonly migration: MigrationName;
  readonly labelsBlob: Blob;
}

export const OLD_ANSWERS = z.strictObject({
  atTime: timestampSchema,
  slikId: slikIdSchema,
  answersSlikId: slikIdSchema,
});
const { slikText, ...beforeText } = KINDS.slikWritten.shape;
/**
 * An older dalbo's `slikWritten`, its fields in that dalbo's order, which its export's columns
 * follow: `replacesSlikId` before `slikText` (cl-vk7's review of the verification, IMPORT-R8).
 */
export const OLD_WRITTEN = z.strictObject({
  ...beforeText,
  replacesSlikId: slikIdSchema.nullable(),
  slikText,
});
/** This dalbo's kinds, with an older dalbo's two beside them: what an older store or export is read with. */
export const OLD_FACTS = { ...FACTS, slikWritten: OLD_WRITTEN, slikAnswers: OLD_ANSWERS };
const factSchema = factOfSchema(FACTS);

/** What says a row's kind, and what it holds. */
export type KindAndFields = Pick<OldRow, "type" | "fields">;

/** A row of a kind this dalbo no longer writes: a `slikAnswers`, or a `slikWritten` with `replacesSlikId`. */
export const isOld = ({ type, fields }: KindAndFields): boolean =>
  type === "slikAnswers" || (type === "slikWritten" && "replacesSlikId" in fields);

/** Why an old row can't be read as its old kind had it; null when it can. */
export const oldWhy = ({ type, fields }: KindAndFields): ShownWords | null => {
  const parsed = (type === "slikAnswers" ? OLD_ANSWERS : OLD_WRITTEN).safeParse(fields);
  return parsed.success
    ? null
    : shownWords(
        `not a valid ${type} as an older dalbo wrote it: ${z.prettifyError(parsed.error)}`,
      );
};
const ID_BRANDS = z.enum(["SlikId", "RowId"]);

/**
 * The fields that name a row by its id, in any kind: each branded `SlikId` or `RowId` wherever it's
 * a field, as a test holds, so one set serves every kind.
 */
export const NAMING: ReadonlySet<FieldName> = new Set(
  Object.values(FACTS).flatMap((schema) =>
    [...fieldKindsOf(schema)]
      .filter(([, field]) => field.type === "string" && ID_BRANDS.safeParse(field.brand).success)
      .map(([name]) => name),
  ),
);

/** The fields that name a kind, as `aboutKind` does: each an enum of the kinds. */
export const KIND_NAMING: ReadonlySet<FieldName> = new Set(
  Object.values(FACTS).flatMap((schema) =>
    [...fieldKindsOf(schema)]
      .filter(
        ([, field]) =>
          field.type === "string" && (field.enum ?? []).some((value) => value === "sliceAdded"),
      )
      .map(([name]) => name),
  ),
);

/** A row's fields with each kind an older dalbo named, `slikAnswers`, named as it is now. */
const kindsAnew = (fields: OldRow["fields"]): OldRow["fields"] => ({
  ...fields,
  ...Object.fromEntries(
    [...KIND_NAMING]
      .filter((name) => fields[name] === "slikAnswers")
      .map((name) => [name, "slikRelatesTo"]),
  ),
});

/**
 * Why a row a store holds can't be read, as its older kind had it or as this dalbo's, a kind it
 * names by its name now; null when it can (slice-012c, R8: one check for every store).
 */
export const rowWhy = (row: OldRow): ShownWords | null => {
  if (isOld(row)) return oldWhy(row);
  const schema = Object.entries<FactSchema>(FACTS).find(([name]) => name === row.type)?.[1];
  if (schema === undefined) return shownWords(`${row.type} isn't a kind this dalbo knows`);
  const parsed = schema.safeParse(kindsAnew(row.fields));
  return parsed.success
    ? null
    : shownWords(`not a valid ${row.type}: ${z.prettifyError(parsed.error)}`);
};

/** Where a row comes among the rest: by its time, then its id. */
const placeOf = ({ id, fields }: OldRow): ShownWords =>
  shownWords(`${String(timestampSchema.safeParse(fields["atTime"]).data)} ${id}`);
const inOrder = (rows: readonly OldRow[]): readonly OldRow[] =>
  rows.toSorted((a, b) => (placeOf(a) < placeOf(b) ? -1 : 1));

/** The rows being written, and the ids they replace. */
interface Work extends Rewriter {
  readonly gone: FactId[];
  readonly written: RewrittenRow[];
  readonly ids: Map<FactId, FactId>;
  readonly madeOf: Map<FactId, FactId>;
}

/** A rewrite, and which old row each it writes was made of: a relation and a label too, which no old id became. */
export interface RewriteMade extends Rewrite {
  readonly madeOf: ReadonlyMap<FactId, FactId>;
}

/** A fact written in place of `from`, with its `migrated` label. */
const write = async (
  work: Work,
  from: OldRow,
  type: OldRow["type"],
  fields: OldRow["fields"],
): Promise<FactId> => {
  const { author } = from;
  if (author === null) throw new RowNotRewritten(from, "no-author");
  const fact = factSchema.parse({ ...fields, type });
  const id = await factId(fact, author);
  work.written.push({ fact, id, author });
  const label = factSchema.parse({
    type: "rowLabelled",
    atTime: fields["atTime"],
    aboutKind: type,
    aboutId: id,
    label: labelSchema.parse("migrated"),
    labelsBlob: work.labelsBlob,
    labelledAtEntry: true,
    labelledBecause: becauseFreeTextSchema.parse(
      `${from.type} ${from.id}, rewritten by ${work.migration}`,
    ),
  });
  const labelId = await factId(label, work.runner);
  work.written.push({ fact: label, id: labelId, author: work.runner });
  work.madeOf.set(id, from.id).set(labelId, from.id);
  return id;
};

const newId = (work: Work, id: OldRow["fields"][keyof OldRow["fields"]]): typeof id =>
  typeof id === "string" ? (work.ids.get(factIdSchema.parse(id)) ?? id) : id;

/** Every `slikWritten`, without `replacesSlikId`, under its new id. */
const writtenAnew = async (work: Work, rows: readonly OldRow[]): Promise<void> => {
  for (const row of rows.filter(({ type }) => type === "slikWritten")) {
    const { replacesSlikId: _gone, ...fields } = OLD_WRITTEN.parse(row.fields);
    const id = await write(work, row, "slikWritten", fields);
    work.ids.set(row.id, id);
    work.gone.push(row.id);
  }
};

/** The relations the old rows held: a `replaces` for each `replacesSlikId`, a `re` for each answer. */
const relationsAnew = async (work: Work, rows: readonly OldRow[]): Promise<void> => {
  for (const row of rows) {
    if (row.type === "slikWritten") {
      const { atTime, replacesSlikId } = OLD_WRITTEN.parse(row.fields);
      if (replacesSlikId === null) continue;
      const slikId = newId(work, row.id);
      const toSlikId = newId(work, replacesSlikId);
      await write(work, row, "slikRelatesTo", { atTime, slikId, toSlikId, relation: "supersedes" });
    } else {
      const { atTime, slikId, answersSlikId } = OLD_ANSWERS.parse(row.fields);
      const relation = { slikId: newId(work, slikId), toSlikId: newId(work, answersSlikId) };
      const fields = { atTime, ...relation, relation: "re" };
      const id = await write(work, row, "slikRelatesTo", fields);
      work.ids.set(row.id, id);
      work.gone.push(row.id);
    }
  }
};

/** One pass over the other rows: each naming a changed id rewritten; whether any was. */
const namingAnew = async (work: Work, rows: readonly OldRow[]): Promise<boolean> => {
  let changed = false;
  for (const row of rows) {
    if (work.ids.has(row.id)) continue;
    const naming = [...NAMING].filter((name) => newId(work, row.fields[name]) !== row.fields[name]);
    // A row naming `slikAnswers` by kind names an answer by id, which changes, so it's here.
    if (naming.length === 0) continue;
    const fields = {
      ...kindsAnew(row.fields),
      ...Object.fromEntries(naming.map((name) => [name, newId(work, row.fields[name])])),
    };
    const id = await write(work, row, row.type, fields);
    work.ids.set(row.id, id);
    work.gone.push(row.id);
    changed = true;
  }
  return changed;
};

/**
 * The rewrite of a store's rows: nothing to do for a store with no old row, so every row is read
 * once and the rest kept; a row of no kind any dalbo had refused, `RowNotRewritten`, nothing written.
 */
export const rewriteOld = async (rows: readonly OldRow[], by: Rewriter): Promise<RewriteMade> => {
  const odd = rows.find(({ type }) => type !== "slikAnswers" && !Object.hasOwn(FACTS, type));
  if (odd !== undefined) throw new RowNotRewritten(odd, "no-kind");
  const work: Work = { ...by, gone: [], written: [], ids: new Map(), madeOf: new Map() };
  const old = inOrder(rows.filter((row) => isOld(row)));
  if (old.length === 0) return { gone: [], written: [], ids: new Map(), madeOf: new Map() };
  await writtenAnew(work, old);
  await relationsAnew(work, old);
  const others = inOrder(
    rows.filter(({ type }) => type !== "slikAnswers" && type !== "slikWritten"),
  );
  while (await namingAnew(work, others));
  return { gone: work.gone, written: work.written, ids: work.ids, madeOf: work.madeOf };
};
