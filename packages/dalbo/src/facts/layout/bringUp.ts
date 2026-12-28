import { join } from "node:path";
import {
  evoluAuthorsIn,
  openEvoluReader,
  appIn,
  madeWhole,
  DALBO_EVOLU,
  type EvoluFolder,
  evoluFolderSchema,
  type EvoluSchema,
  type GoneRow,
  rewriterOver,
} from "dalbo-store-evolu";
import type { Making } from "./make.ts";
import { evoluRowsIn, OLD_EVOLU, sqliteRowsIn } from "#src/facts/migrating/readOld.ts";
import { type Rewriter, rewriteOld } from "#src/facts/migrating/rewrite.ts";
import {
  type OldRow,
  type RewrittenRow,
  type DalboFacts,
  type FactId,
  type FactSchemas,
  type FactType,
  factTypeNameSchema,
  StoreLocked,
  type Agent,
  STORE_FILES,
  type StoreFolder,
  storeFolderSchema,
  type DatabaseStore,
} from "dalbo-facts";
import { bodyError } from "#src/facts/parity/bodyError.ts";
import type { StoreKeeping } from "dalbo-store-interface";
import { EvoluBringUpFailed } from "./bringUpFailed.ts";
import type { BackupPath } from "./backup.ts";
import { leftOf } from "#src/facts/migrating/stoppedBackup.ts";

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

/** Who brings it up, and the backup its old rows are in, where a stopped run left SQLite's file past its config; else null. */
export interface BringingUp {
  readonly by: Rewriter;
  readonly rowsFrom: BackupPath | null;
}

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
  sqlite: StoreKeeping<DalboFacts>,
  by: Rewriter,
): Promise<BroughtUp> => {
  const old = await sqliteRowsIn(sqlite);
  const rewrite = await rewriteOld(old, by);
  await sqlite.broughtUp();
  if (rewrite.gone.length > 0) await sqlite.rewritten(rewrite.gone, rewrite.written);
  return { authors: [], ids: rewrite.ids };
};

/**
 * SQLite's rewrite that a stopped run left undone, done from the backup it made (slice-062, Design 6): the file's own old rows may have gone
 * with the table a migration dropped. Done already, there's nothing to write.
 */
const sqliteFinished = async (
  sqlite: StoreKeeping<DalboFacts>,
  backup: StoreKeeping<DalboFacts>,
  by: Rewriter,
): Promise<BroughtUp> => {
  const old = await sqliteRowsIn(backup);
  const rewrite = await rewriteOld(old, by);
  await sqlite.broughtUp();
  const left = leftOf(rewrite, await sqliteRowsIn(sqlite));
  if (left.gone.length + left.written.length > 0) await sqlite.rewritten(left.gone, left.written);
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
  store: DatabaseStore,
  { by, rowsFrom }: BringingUp,
  given: Making,
): Promise<BroughtUp> => {
  if (store === "sqlite") {
    const sqlite = given.sqliteIn(folder);
    if (rowsFrom === null) return sqliteRewritten(sqlite, by);
    return sqliteFinished(sqlite, given.sqliteIn(storeFolderSchema.parse(rowsFrom)), by);
  }
  const evolu = evoluFolderSchema.parse(join(folder, STORE_FILES.evolu));
  const ids = await evoluRewritten(evolu, by, given.running);
  return { authors: await bringUpEvolu(DALBO_EVOLU, evolu), ids };
};
