import { z } from "zod";
import { factId } from "../factId.ts";
import { fieldKindsOf } from "../fieldKinds.ts";
import {
  becauseFreeTextSchema,
  type Blob,
  labelSchema,
  slikIdSchema,
  timestampSchema,
} from "../kinds/brands.ts";
import { KINDS } from "../kinds/all.ts";
import type { MigrationName } from "../layout/config.ts";
import {
  type DalboFacts,
  type FactId,
  factIdSchema,
  type FactOf,
  factOfSchema,
  FACTS,
  type FactSchema,
} from "../schema.ts";
import type { Agent } from "../sliceSchema.ts";

/**
 * Old rows rewritten into this dalbo's schema (slice-012c, Design 7, R8; one code path for
 * `facts migrate` on every store and `facts import` of an older export): each keeping its author
 * and time. A `slikWritten` loses `replacesSlikId`, and so gets a new id, its id hashing its
 * fields; one that had it gains a `slikRelatesTo` of `supersedes` (R12). A `slikAnswers` becomes a
 * `slikRelatesTo` of `re`. Then every row naming a changed id, by a field branded `SlikId` or
 * `RowId`, is rewritten with the new one, in time order, until none names an old id. Each row
 * written gets a `migrated` label, its time the row's, its author the migration's runner.
 */

/** A row as a store holds it, of any kind this dalbo or an older one wrote. */
export interface OldRow {
  readonly type: string;
  readonly id: FactId;
  readonly author: Agent | null;
  readonly fields: Readonly<Record<string, unknown>>;
}

/** A row written by the rewrite, with its id, and the old row it was made from, if any. */
export interface RewrittenRow {
  readonly fact: FactOf<DalboFacts>;
  readonly id: FactId;
  readonly author: Agent;
}

/** What the rewrite did: the old rows gone, the rows written, and each old id's new one. */
export interface Rewrite {
  readonly gone: readonly FactId[];
  readonly written: readonly RewrittenRow[];
  readonly ids: ReadonlyMap<FactId, FactId>;
}

/** A row of no kind any schema had: refused, naming it, nothing changed. */
export class RowOfNoKind extends Error {
  readonly row: OldRow;
  constructor(row: OldRow) {
    super(`${row.type} ${row.id} is of no kind any dalbo had`);
    this.name = "RowOfNoKind";
    this.row = row;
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

/** A row of a kind this dalbo no longer writes: a `slikAnswers`, or a `slikWritten` with `replacesSlikId`. */
export const isOld = ({ type, fields }: Pick<OldRow, "type" | "fields">): boolean =>
  type === "slikAnswers" || (type === "slikWritten" && "replacesSlikId" in fields);

/** Why an old row can't be read as its old kind had it; null when it can. */
export const oldWhy = ({ type, fields }: Pick<OldRow, "type" | "fields">): string | null => {
  const parsed = (type === "slikAnswers" ? OLD_ANSWERS : OLD_WRITTEN).safeParse(fields);
  return parsed.success
    ? null
    : `not a valid ${type} as an older dalbo wrote it: ${z.prettifyError(parsed.error)}`;
};
const ID_BRANDS: ReadonlySet<string> = new Set(["SlikId", "RowId"]);

/**
 * The fields that name a row by its id, in any kind: each branded `SlikId` or `RowId` wherever it's
 * a field, as a test holds, so one set serves every kind.
 */
export const NAMING: ReadonlySet<string> = new Set(
  Object.values(FACTS).flatMap((schema) =>
    [...fieldKindsOf(schema)]
      .filter(([, field]) => field.type === "string" && ID_BRANDS.has(field.brand ?? ""))
      .map(([name]) => name),
  ),
);

/** The fields that name a kind, as `aboutKind` does: each an enum of the kinds. */
export const KIND_NAMING: ReadonlySet<string> = new Set(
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
const kindsAnew = (fields: Readonly<Record<string, unknown>>): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(fields).map(([name, value]) => [
      name,
      KIND_NAMING.has(name) && value === "slikAnswers" ? "slikRelatesTo" : value,
    ]),
  );

/**
 * Why a row a store holds can't be read, as its older kind had it or as this dalbo's, a kind it
 * names by its name now; null when it can (slice-012c, R8: one check for every store).
 */
export const rowWhy = (row: OldRow): string | null => {
  if (isOld(row)) return oldWhy(row);
  const schema = Object.entries<FactSchema>(FACTS).find(([name]) => name === row.type)?.[1];
  if (schema === undefined) return `${row.type} isn't a kind this dalbo knows`;
  const parsed = schema.safeParse(kindsAnew(row.fields));
  return parsed.success ? null : `not a valid ${row.type}: ${z.prettifyError(parsed.error)}`;
};

const inOrder = (rows: readonly OldRow[]): readonly OldRow[] =>
  rows.toSorted((a, b) =>
    `${String(a.fields["atTime"])} ${a.id}` < `${String(b.fields["atTime"])} ${b.id}` ? -1 : 1,
  );

/** The rows being written, and the ids they replace. */
interface Work extends Rewriter {
  readonly gone: FactId[];
  readonly written: RewrittenRow[];
  readonly ids: Map<FactId, FactId>;
}

/** A fact written in place of `from`, with its `migrated` label. */
const write = async (
  work: Work,
  from: OldRow,
  type: string,
  fields: Readonly<Record<string, unknown>>,
): Promise<FactId> => {
  const { author } = from;
  if (author === null)
    throw new Error(`${from.type} ${from.id} has no author, so can't be rewritten`);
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
  work.written.push({ fact: label, id: await factId(label, work.runner), author: work.runner });
  return id;
};

const newId = (work: Work, id: unknown): unknown =>
  typeof id === "string" ? (work.ids.get(factIdSchema.parse(id)) ?? id) : id;

/** Every `slikWritten`, without `replacesSlikId`, under its new id. */
const writtenAnew = async (work: Work, rows: readonly OldRow[]): Promise<void> => {
  for (const row of rows.filter(({ type }) => type === "slikWritten")) {
    const { replacesSlikId: _gone, ...fields } = OLD_WRITTEN.parse(row.fields);
    work.ids.set(row.id, await write(work, row, "slikWritten", fields));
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
      work.ids.set(
        row.id,
        await write(work, row, "slikRelatesTo", { atTime, ...relation, relation: "re" }),
      );
      work.gone.push(row.id);
    }
  }
};

/** One pass over the other rows: each naming a changed id rewritten; whether any was. */
const namingAnew = async (work: Work, rows: readonly OldRow[]): Promise<boolean> => {
  let changed = false;
  for (const row of rows) {
    if (work.ids.has(row.id)) continue;
    const naming = Object.keys(row.fields).filter(
      (name) => NAMING.has(name) && newId(work, row.fields[name]) !== row.fields[name],
    );
    // A row naming `slikAnswers` by kind names an answer by id, which changes, so it's here.
    if (naming.length === 0) continue;
    const fields = kindsAnew(row.fields);
    for (const name of naming) fields[name] = newId(work, fields[name]);
    work.ids.set(row.id, await write(work, row, row.type, fields));
    work.gone.push(row.id);
    changed = true;
  }
  return changed;
};

/**
 * The rewrite of a store's rows: nothing to do for a store with no old row, so every row is read
 * once and the rest kept; a row of no kind any dalbo had refused, `RowOfNoKind`, nothing written.
 */
export const rewriteOld = async (rows: readonly OldRow[], by: Rewriter): Promise<Rewrite> => {
  const odd = rows.find(({ type }) => type !== "slikAnswers" && !Object.hasOwn(FACTS, type));
  if (odd !== undefined) throw new RowOfNoKind(odd);
  const work: Work = { ...by, gone: [], written: [], ids: new Map() };
  const old = inOrder(rows.filter((row) => isOld(row)));
  if (old.length === 0) return { gone: [], written: [], ids: new Map() };
  await writtenAnew(work, old);
  await relationsAnew(work, old);
  const others = inOrder(
    rows.filter(({ type }) => type !== "slikAnswers" && type !== "slikWritten"),
  );
  while (await namingAnew(work, others));
  return { gone: work.gone, written: work.written, ids: work.ids };
};
