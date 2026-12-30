import { existsSync } from "node:fs";
import { join } from "node:path";
import {
  type Agent,
  type FactSchemas,
  namedOnce,
  STORE_FILES,
  type StoreFolder,
} from "dalbo-facts";
import {
  type CopiesItself,
  type KeepsItsList,
  type KeptWhole,
  type ListFound,
  type StoreKeeping,
  type SaysWhatItCantTake,
  takesAnything,
  wholeAlone,
} from "dalbo-store-interface";
import type { SqliteWaiting } from "#src/given.ts";
import {
  openSqliteStore,
  type SqliteFile,
  sqliteFileSchema,
  type SqliteSchema,
  type SqliteStore,
} from "#src/sqliteStore.ts";
import { sqliteCopied } from "./copied.ts";
import { makeSqliteStore } from "./made.ts";
import { listIn } from "./listOn.ts";
import { sqliteRowsAsWritten } from "./rowsAsWritten.ts";

/** SQLite's store in one folder, looked after as `StoreKeeping` asks (slice-062a): what `adapters` gives the rest of dalbo. */

/** What's asked of any store, its list, and a copy of itself: opened for nobody too, as itself, with its `rewrite`. */
export interface SqliteKeeping<S extends FactSchemas<S>>
  extends
    StoreKeeping<S, SqliteStore<S>, Agent | null>,
    KeepsItsList,
    CopiesItself,
    KeptWhole,
    SaysWhatItCantTake<S> {}

/** Whose databases a step opened, or made: nobody's, all of them having the one file. */
const NOBODYS: readonly Agent[] = [];

const listFoundAt = (file: SqliteFile, waiting: SqliteWaiting): Promise<ListFound> =>
  namedOnce(waiting.timing, () => listIn(file, waiting));

/** Whether its file is there, and so whether it's missing: it's one store, by itself. */
const whetherThere = <S extends FactSchemas<S>>(
  file: SqliteFile,
): Pick<SqliteKeeping<S>, "isThere" | "cantTake" | keyof KeptWhole> => {
  const isThere = () => existsSync(file);
  return { isThere, ...wholeAlone("sqlite", isThere), ...takesAnything };
};

/** `act` done, what it throws at once a rejection as any later. */
const later = <R>(act: () => R | Promise<R>): Promise<R> => Promise.resolve().then(act);

export const sqliteKeeping =
  <S extends FactSchemas<S>>(schema: SqliteSchema<S>, waiting: SqliteWaiting) =>
  (folder: StoreFolder): SqliteKeeping<S> => {
    const file = sqliteFileSchema.parse(join(folder, STORE_FILES.sqlite));
    const { lockWait, timing } = waiting;
    const opened: SqliteKeeping<S>["opened"] = (author) =>
      later(() => openSqliteStore(schema, file, author, lockWait, timing));
    return {
      ...whetherThere<S>(file),
      listFound: () => listFoundAt(file, waiting),
      madeFor: () =>
        later(() => {
          makeSqliteStore(schema, file, lockWait, timing);
        }),
      broughtUp: () =>
        later(() => {
          if (existsSync(file)) makeSqliteStore(schema, file, lockWait, timing);
          return NOBODYS;
        }),
      copiedTo: (to) => sqliteCopied(file, to, waiting),
      rowsAsWritten: (kinds) => later(() => sqliteRowsAsWritten(file, kinds, waiting)),
      rewritten: async ({ gone, rows }) => {
        await using store = await opened(null);
        const ids = gone.map(({ id }) => id);
        await store.rewrite(ids, rows);
        return NOBODYS;
      },
      everyRow: () => opened(null),
      opened,
    };
  };
