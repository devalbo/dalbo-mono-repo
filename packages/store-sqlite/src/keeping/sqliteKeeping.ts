import { existsSync } from "node:fs";
import { join } from "node:path";
import { type Agent, type FactSchemas, STORE_FILES, type StoreFolder } from "dalbo-facts";
import type { ListFound, StoreKeeping } from "dalbo-store-interface";
import type { SqliteWaiting } from "#src/given.ts";
import {
  makeSqliteStore,
  openSqliteStore,
  type SqliteFile,
  sqliteFileSchema,
  type SqliteSchema,
  type SqliteStore,
} from "#src/sqliteStore.ts";
import { sqliteCopied } from "./copied.ts";
import { readMigrations } from "./migrations.ts";
import { sqliteRowsAsWritten } from "./rowsAsWritten.ts";

/** SQLite's store in one folder, looked after as `StoreKeeping` asks (slice-062a): what `adapters` gives the rest of dalbo. */

/** What's asked of any store, and that SQLite's opens as itself: with its `rewrite` too. */
export interface SqliteKeeping<S extends FactSchemas<S>> extends StoreKeeping<S> {
  readonly opened: (author: Agent | null) => Promise<SqliteStore<S>>;
}

const listFoundAt = async (
  file: SqliteFile,
  { lockWait, timing }: SqliteWaiting,
): Promise<ListFound> => {
  if (!existsSync(file)) return { is: "no-file" };
  const read = await readMigrations(file, lockWait, timing);
  if (read.unreadable !== undefined) {
    return { is: "unreadable", why: read.unreadable, problem: read.problem };
  }
  const { migrations } = read;
  return migrations.length === 0 ? { is: "none" } : { is: "list", migrations: [...migrations] };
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
      isThere: () => existsSync(file),
      listFound: () => listFoundAt(file, waiting),
      broughtUp: () =>
        later(() => {
          makeSqliteStore(schema, file, lockWait, timing);
        }),
      copiedTo: (to) => sqliteCopied(file, to, waiting),
      rowsAsWritten: (kinds) => later(() => sqliteRowsAsWritten(file, kinds, waiting)),
      rewritten: async (gone, rows) => {
        await using store = await opened(null);
        await store.rewrite(gone, rows);
      },
      opened,
    };
  };
