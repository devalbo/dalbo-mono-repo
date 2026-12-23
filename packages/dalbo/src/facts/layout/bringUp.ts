import { join } from "node:path";
import { evoluAuthorsIn, openEvoluReader } from "../evoluReader.ts";
import { appIn } from "../evolu/app.ts";
import { madeWhole } from "../evolu/madeWhole.ts";
import type { Making } from "./make.ts";
import {
  DALBO_EVOLU,
  type EvoluFolder,
  evoluFolderSchema,
  type EvoluSchema,
} from "../evoluStore.ts";
import { evoluRowsIn, OLD_EVOLU, sqliteRowsIn } from "../migrating/readOld.ts";
import { type Rewriter, rewriteOld } from "../migrating/rewrite.ts";
import { type OldRow, type RewrittenRow } from "../basics/oldRows.ts";
import { type GoneRow, rewriterOver } from "../evolu/evoluWriter.ts";
import {
  type DalboFacts,
  type FactId,
  type FactSchemas,
  type FactType,
  factTypeNameSchema,
} from "../schema.ts";
import { bodyError } from "../parity/bodyError.ts";
import { StoreLocked } from "../json/storeLocked.ts";
import type { LockTiming } from "../basics/lockTiming.ts";
import { type LockWait } from "../lockWait.ts";
import { timingOf } from "../../recording/usage/timingOf.ts";
import type { Agent } from "../sliceSchema.ts";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  openSqliteStore,
  type SqliteFile,
  sqliteFileSchema,
  type SqliteSchema,
} from "../sqliteStore.ts";
import { STORE_FILES, type StoreFolder } from "../storeWhere.ts";
import { EvoluBringUpFailed } from "./bringUpFailed.ts";

/**
 * SQLite brought up to `schema` (slice-003a2c, Design 2, its 4): its migrations run, all or none, as
 * drizzle does. Taking the schema, a test brings a store up to one with an invented fact (Design 3).
 */
export const bringUpSqlite = <S extends FactSchemas<S>>(
  schema: SqliteSchema<S>,
  file: SqliteFile,
  lockWait: LockWait,
  timing: LockTiming,
): void => {
  makeSqliteStore(schema, file, lockWait, timing);
};

/**
 * Each author's Evolu database brought up (Design 2, its 5; cl-rv1's F3): opened as a reader is,
 * one fact type listed, then closed. The open is lazy: the first query is what makes Evolu bring
 * the database's tables up to the schema, every one a new fact needs. Evolu keeps the schema a
 * database was first opened with in a process, so this runs in a dalbo of its own, as the command
 * does. No relay, and none made for an author who has none. The authors, in the order their
 * secrets are found. `open` is the reader's, unless a test gives one.
 */
export const bringUpEvolu = async <S extends FactSchemas<S>>(
  schema: EvoluSchema<S>,
  folder: EvoluFolder,
  open: typeof openEvoluReader = openEvoluReader,
): Promise<readonly Agent[]> => {
  const authors = await evoluAuthorsIn(folder);
  const types = Object.keys(schema.facts).filter(
    (name): name is FactType<S> => name in schema.facts,
  );
  for (const author of authors) {
    try {
      await using reader = await open(schema, { folder, author });
      for (const type of types.slice(0, 1)) await reader.list(type);
    } catch (error) {
      // a lock held past its wait is every command's refusal, no author's database failing
      const own = bodyError(error);
      throw own instanceof StoreLocked ? error : new EvoluBringUpFailed(author, own);
    }
  }
  return authors;
};

/** A store brought up: the authors whose Evolu databases were opened, and each old id's new one. */
export interface BroughtUp {
  readonly authors: readonly Agent[];
  readonly ids: ReadonlyMap<FactId, FactId>;
}

/**
 * SQLite brought up, its older dalbo's rows rewritten (slice-012c, R8: in place, behind the
 * backup the caller made): every row read before the migrations run, then each old one deleted and
 * the rewritten kept, in one transaction.
 */
const sqliteRewritten = async (
  file: SqliteFile,
  by: Rewriter,
  lockWait: LockWait,
  timing: LockTiming,
): Promise<BroughtUp> => {
  const rewrite = await rewriteOld(sqliteRowsIn(file, lockWait, timing), by);
  bringUpSqlite(DALBO_SQLITE, file, lockWait, timing);
  if (rewrite.gone.length > 0) {
    await using store = openSqliteStore(DALBO_SQLITE, file, null, lockWait, timing);
    await store.rewrite(rewrite.gone, rewrite.written);
  }
  return { authors: [], ids: rewrite.ids };
};

/** Every row of `held` once, by its id: the same row in two authors' databases, synced, read once. */
const onceEach = (held: ReadonlyMap<Agent, readonly OldRow[]>): readonly OldRow[] => [
  ...new Map([...held.values()].flat().map((row) => [row.id, row])).values(),
];

/**
 * Each of `rows`' authors whose Evolu database isn't in the folder, but the runner: their rows are
 * written in their own database alone, so a rewrite that needs one is refused, nothing written.
 */
const checkAuthorsHere = (
  held: ReadonlyMap<Agent, readonly OldRow[]>,
  rows: readonly RewrittenRow[],
  runner: Agent,
): void => {
  const away = rows.find(({ author }) => author !== runner && !held.has(author));
  if (away !== undefined) {
    throw new Error(
      `${away.fact.type} ${away.id} is ${away.author}'s, whose Evolu database isn't here to write it in`,
    );
  }
};

/** In `author`'s Evolu database, `gone` marked deleted and `rows` written, in one batch. */
const rewrittenIn = async (
  folder: EvoluFolder,
  author: Agent,
  gone: readonly GoneRow[],
  rows: readonly RewrittenRow[],
  running: Making["running"],
): Promise<void> => {
  await madeWhole(OLD_EVOLU.tables, { folder, author }, running);
  await using app = await appIn(OLD_EVOLU.tables, folder, author);
  const ids = new Map(rows.map(({ id, fact }) => [id, fact]));
  await rewriterOver<DalboFacts>(app.evolu, OLD_EVOLU.tables, app.group, author)(gone, ids);
};

/**
 * Evolu's older dalbo's rows rewritten (slice-012c, R8: in place, behind the backup the caller
 * made): every author's database read, then in each, the old rows it holds marked deleted and its
 * author's rewritten rows written, in one batch; the `migrated` labels in the runner's. Each old
 * id's new one. A run stopped between two databases is run again to the same end: the rows are
 * read from every database again, and the ids are their content.
 */
const evoluRewritten = async (
  folder: EvoluFolder,
  by: Rewriter,
  running: Making["running"],
): Promise<ReadonlyMap<FactId, FactId>> => {
  const held = await evoluRowsIn(folder);
  const rewrite = await rewriteOld(onceEach(held), by);
  if (rewrite.gone.length === 0) return rewrite.ids;
  checkAuthorsHere(held, rewrite.written, by.runner);
  const gone = new Set(rewrite.gone);
  for (const author of new Set([...held.keys(), by.runner])) {
    const goneHere = (held.get(author) ?? []).filter(({ id }) => gone.has(id));
    await rewrittenIn(
      folder,
      author,
      goneHere.map(({ type, id }) => ({ type: factTypeNameSchema.parse(type), id })),
      rewrite.written.filter((row) => row.author === author),
      running,
    );
  }
  return rewrite.ids;
};

/**
 * The store of `store`'s type in `folder` brought up to this dalbo's version (Design 2, its 4 and
 * 5), its older dalbo's rows rewritten (slice-012c, R8): the authors whose Evolu databases were
 * opened, none for SQLite; each old id's new one. SQLite's failure is a rejection, as Evolu's is.
 */
export const bringUpIn = async (
  folder: StoreFolder,
  store: "sqlite" | "evolu",
  by: Rewriter,
  given: Making,
): Promise<BroughtUp> => {
  if (store === "sqlite") {
    return sqliteRewritten(
      sqliteFileSchema.parse(join(folder, STORE_FILES.sqlite)),
      by,
      given.lockWait,
      timingOf(given),
    );
  }
  const evolu = evoluFolderSchema.parse(join(folder, STORE_FILES.evolu));
  const ids = await evoluRewritten(evolu, by, given.running);
  return { authors: await bringUpEvolu(DALBO_EVOLU, evolu), ids };
};
