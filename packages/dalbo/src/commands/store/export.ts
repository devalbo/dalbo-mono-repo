import { JUST_BUILT } from "./judged.ts";
import { lineBreak, message, value } from "@optique/core/message";
import { z } from "zod";
import type { Context } from "../../adapters/ports.ts";
import type { FilePath } from "../../facts/basics/paths.ts";
import { csvOf, type CsvRow } from "../../facts/export/csv.ts";
import { type Counted, manifestFileOf } from "../../facts/export/manifest.ts";
import { type ZipName, zipNameSchema, zipOf } from "../../facts/export/zip.ts";
import {
  type DalboFacts,
  FACTS,
  type FactType,
  type FieldName,
  fieldNameSchema,
  FACT_TYPES,
} from "../../facts/schema.ts";
import { timestampSchema } from "../../facts/kinds/brands.ts";
import type { FactStore, KeptOf } from "../../facts/store.ts";
import { type CommandResult, failed, succeeded } from "../result.ts";
import { type Place, type ReadArgs, storeWhereOf, withStore } from "../storeAccess.ts";
import { together } from "../../facts/evoluReader.ts";
import type { Importing } from "../../facts/layout/make.ts";
import { type InitStore, type Kept, keptBy } from "../../facts/layout/setUp.ts";
import { JSONL_FS } from "../../facts/storeWhere.ts";

/** What `facts export` wrote: the zip, and each kind's rows. */
export interface Exported {
  readonly to: FilePath;
  readonly rows: readonly { readonly type: FactType<DalboFacts>; readonly count: number }[];
}

/** A stored row, every column text, a number, yes or no, or null: its id, its author and its fields. */
const storedRowSchema = z.record(
  fieldNameSchema,
  z.union([z.string(), z.number(), z.boolean()]).nullable(),
);

/** A stored row as a CSV's row, its id, author and fields each a cell. */
export const csvRowOf = (stored: unknown): CsvRow =>
  new Map(
    Object.entries(storedRowSchema.parse(stored)).map(([raw, cell]) => [
      fieldNameSchema.parse(raw),
      cell,
    ]),
  );

/** A kind's columns: `id` and `author` first, then its fields, in its schema's order. */
export const columnsOf = (type: FactType<DalboFacts>): readonly FieldName[] =>
  ["id", "author", ...Object.keys(FACTS[type].shape)].map((raw) => fieldNameSchema.parse(raw));

/** The time a row was written, in milliseconds, to order by: every kind has `atTime`. */
const timeOf = (row: CsvRow): number =>
  Date.parse(timestampSchema.parse(row.get(fieldNameSchema.parse("atTime"))));

/** Two ids compared by their characters' codes, as no locale changes. */
const byCode = (a: string, b: string): number => (a < b ? -1 : Number(a > b));

/**
 * Rows in time order, then by id, so every store gives one order (Design 1). Ids by their
 * characters' codes, never `localeCompare`, whose order is the machine's locale's.
 */
const inOrder = (rows: readonly CsvRow[]): readonly CsvRow[] => {
  const id = fieldNameSchema.parse("id");
  return rows.toSorted(
    (a, b) => timeOf(a) - timeOf(b) || byCode(String(a.get(id)), String(b.get(id))),
  );
};

/** What an export reads of a store: its rows, a kind at a time. */
export type Listing = Pick<FactStore<DalboFacts>, "list">;

/** A kind's file: every row the store lists, as a CSV. */
const kindFile = async (store: Listing, type: FactType<DalboFacts>): Promise<Counted> =>
  fileOf(type, await store.list(type));

/** A kind's file of `stored`, its rows as a store gives them, as a CSV. */
const fileOf = (type: FactType<DalboFacts>, stored: readonly unknown[]): Counted => {
  const columns = columnsOf(type);
  const rows = stored.map((each) => csvRowOf(each));
  return {
    name: zipNameSchema.parse(`${type}.csv`),
    bytes: new TextEncoder().encode(csvOf(columns, inOrder(rows))),
    rows: rows.length,
  };
};

/** A kind's file, and its kind. */
export interface KindFile extends Counted {
  readonly type: FactType<DalboFacts>;
}

/** Every kind's file, in the schema's order: what a store exports, but for its manifest. */
export const kindFiles = async (store: Listing): Promise<readonly KindFile[]> => {
  const kinds = [];
  for (const type of FACT_TYPES) {
    kinds.push({ type, ...(await kindFile(store, type)) });
  }
  return kinds;
};

/**
 * Every kind's file of `rows`, as a store holding them alone exports them: what `facts import`
 * checks a store it built from an older export against, its rows rewritten (slice-012c, R8).
 */
export const kindFilesOf = (rows: readonly KeptOf<DalboFacts>[]): readonly KindFile[] =>
  FACT_TYPES.map((type) => ({
    type,
    ...fileOf(
      type,
      rows
        .filter(({ fact }) => fact.type === type)
        .map(({ id, author, fact: { type: _type, ...fields } }) => ({ ...fields, id, author })),
    ),
  }));

/**
 * `dalbo facts export <zip>` (slice-003a2d): every row of the store the command opens, read as
 * `slices` reads it, to one zip, a CSV a kind, then its manifest (Design 1); Evolu read as its open
 * gives it, every author's database (slice-030), so its zip holds every author's rows, synced or not
 * (cl-rv1's finding 1). It writes nothing to the store and takes no lock (Design 2); the zip is
 * written new, never over a file.
 */
export const exportFacts = (
  ctx: Context,
  from: FilePath,
  args: ReadArgs,
  to: FilePath,
): Promise<CommandResult<Exported>> =>
  withStore(ctx, from, args, async (store, writer) => {
    if (await ctx.files.exists(to)) {
      return failed(
        "EXPORT_EXISTS",
        message`${value(to)} is there already${lineBreak()}an export is written new, never over a file: name another`,
      );
    }
    const kinds = await kindFiles(store);
    const { repoId } = await storeWhereOf(ctx, writer.root);
    const manifest = await manifestFileOf(
      kinds,
      { id: repoId, name: writer.repo },
      ctx.facts.known.at(-1),
    );
    await ctx.files.writeBytes(to, zipOf([...kinds, manifest]));
    return succeeded({ to, rows: kinds.map(({ type, rows }) => ({ type, count: rows })) });
  });

/** Where `facts import` and a rebuild build, and which stores: those kept, by what was asked. */
export type Building = Place & { readonly kind: InitStore };

/** Every row of `stores` once, by its id: what every author's Evolu databases hold together. */
const listingOf = (stores: readonly FactStore<DalboFacts>[]): Listing => ({
  list: async (type) => together(await Promise.all(stores.map((store) => store.list(type)))),
});

/**
 * A store built, read as an export reads it: SQLite; every author's Evolu database, together; the
 * JSON store, as the runner. Each opened into `opened`, which closes them in the reverse, so one that
 * fails to open leaves none open; one after another, since each Evolu database changes the working
 * folder and puts back the one it found.
 */
const openedToCheck = async (
  ctx: Context,
  { me, relay }: Building,
  importing: Importing,
  store: Kept | typeof JSONL_FS,
  opened: AsyncDisposableStack,
): Promise<readonly FactStore<DalboFacts>[]> => {
  const authors = store === "evolu" ? await ctx.facts.authorsIn(importing.store) : [me];
  const kind = store === "evolu" ? "reader" : store;
  const stores: FactStore<DalboFacts>[] = [];
  for (const author of authors) {
    const one = await ctx.facts.open(importing.store, {
      kind,
      author,
      relay,
      held: null,
      stillCurrent: JUST_BUILT,
    });
    stores.push(opened.use(one));
  }
  return stores;
};

/** Whether two files are the same, byte for byte. */
const same = (a: Uint8Array, b: Uint8Array | undefined): boolean =>
  b !== undefined && a.length === b.length && a.every((byte, at) => byte === b[at]);

/**
 * The first file a store built exports that isn't the zip's (slice-003a2d, Design 5), its JSON
 * store's too when it has one (slice-012c, item 166): its store and name.
 */
export const differing = async (
  ctx: Context,
  place: Building,
  importing: Importing,
  files: ReadonlyMap<ZipName, Uint8Array>,
): Promise<string | null> => {
  const json = importing.store.jsonRoot === null ? [] : [JSONL_FS];
  for (const store of [...keptBy(place.kind), ...json]) {
    await using opened = new AsyncDisposableStack();
    const stores = await openedToCheck(ctx, place, importing, store, opened);
    const again = await kindFiles(listingOf(stores));
    const changed = again.find(({ name, bytes }) => !same(bytes, files.get(name)));
    if (changed !== undefined) return `${store}'s ${changed.name}`;
  }
  return null;
};
