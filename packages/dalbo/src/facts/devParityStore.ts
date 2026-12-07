import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { evoluFileOf, openEvoluReader } from "./evoluReader.ts";
import { type EvoluFolder, type EvoluSchema, openEvoluStore } from "./evoluStore.ts";
import type { RelayAddress } from "./relay.ts";
import { type Agent, agentSchema } from "./sliceSchema.ts";
import { type SqliteFile, type SqliteSchema, openSqliteStore } from "./sqliteStore.ts";
import {
  type FactId,
  type FactSchemas,
  type FactType,
  type FactTypeName,
  factTypeNameSchema,
  type StoredOf,
} from "./schema.ts";
import type { FactStore } from "./store.ts";

/** Where a fact is missing: SQLite, or every author's Evolu database. */
export type MissingFrom = "sqlite" | "evolu";

/**
 * A fact one side holds and the other doesn't: its type and id, its fields as stored, and where it
 * isn't.
 */
export interface ParityGap {
  readonly type: FactTypeName;
  readonly id: FactId;
  readonly fact: Readonly<Record<string, unknown>>;
  readonly missingFrom: MissingFrom;
}

/** The stores don't hold the same facts: thrown by a list, every gap named (slice-002a2, Design 1). */
export class StoreParityError extends Error {
  readonly gaps: readonly ParityGap[];

  constructor(gaps: readonly ParityGap[]) {
    super(`the stores differ: ${String(gaps.length)} facts held by one and not the other`);
    this.name = "StoreParityError";
    this.gaps = gaps;
  }
}

/** The stores `DevParityStore` holds: SQLite, the author's own Evolu database, every other's. */
export interface ParityParts<S extends FactSchemas<S>> {
  readonly sqlite: FactStore<S>;
  readonly own: FactStore<S>;
  readonly others: readonly FactStore<S>[];
}

/** The gaps between SQLite's facts of a type and the Evolu databases' together, by id. */
const gapsIn = <S extends FactSchemas<S>, T extends FactType<S>>(
  type: T,
  sqlite: readonly StoredOf<S, T>[],
  evolu: readonly StoredOf<S, T>[],
): readonly ParityGap[] => {
  const ids = (rows: readonly StoredOf<S, T>[]): ReadonlySet<FactId> =>
    new Set(rows.map((row) => row.id));
  const [inSqlite, inEvolu] = [ids(sqlite), ids(evolu)];
  const name = factTypeNameSchema.parse(type);
  const gap = (fact: StoredOf<S, T>, missingFrom: MissingFrom): ParityGap => ({
    type: name,
    id: fact.id,
    fact,
    missingFrom,
  });
  return [
    ...sqlite.filter((row) => !inEvolu.has(row.id)).map((row) => gap(row, "evolu")),
    ...evolu.filter((row) => !inSqlite.has(row.id)).map((row) => gap(row, "sqlite")),
  ];
};

/**
 * The store contract kept by calling each store that keeps it (devalbo, 2026-12-07: "for now, we
 * should have an implementation of the contract that calls each DB implementation of the
 * contract"; "store contract implementation should be called DevParityStore, since it contains
 * links into each"). A write goes to SQLite, then the author's own Evolu database; a list reads
 * SQLite and every author's Evolu database ("c, compare every author's evolu db"), and gives
 * SQLite's facts when they agree, or throws `StoreParityError` naming each gap. Its lock is
 * SQLite's; it closes the others, then the author's own, then SQLite, the reverse of opening.
 */
export const devParityStore = <S extends FactSchemas<S>>(parts: ParityParts<S>): FactStore<S> => {
  const { sqlite, own, others } = parts;
  const evolus = [own, ...others];
  return {
    write: async (facts) => {
      const written = await sqlite.write(facts);
      await own.write(facts);
      return written;
    },
    list: async (type) => {
      const fromSqlite = await sqlite.list(type);
      const fromEvolu = new Map(
        (await Promise.all(evolus.map((store) => store.list(type))))
          .flat()
          .map((row) => [row.id, row]),
      );
      const gaps = gapsIn(type, fromSqlite, [...fromEvolu.values()]);
      if (gaps.length > 0) {
        throw new StoreParityError(gaps);
      }
      return fromSqlite;
    },
    exclusive: (body) => sqlite.exclusive(body),
    close: async () => {
      for (const store of evolus.toReversed()) {
        await store.close();
      }
      await sqlite.close();
    },
  };
};

/** What `DevParityStore` opens with: the schemas, the files, the author, and their relay. */
export interface ParityOptions<S extends FactSchemas<S>> {
  readonly schemas: { readonly sqlite: SqliteSchema<S>; readonly evolu: EvoluSchema<S> };
  readonly sqliteFile: SqliteFile;
  readonly evoluFolder: EvoluFolder;
  readonly author: Agent;
  readonly relay: RelayAddress;
}

/** The other authors whose Evolu database is in the folder: each with a secret and a file. */
const othersIn = async (folder: EvoluFolder, author: Agent): Promise<readonly Agent[]> => {
  const secrets = (await readdir(join(folder, "authors"))).filter((name) =>
    name.endsWith(".secret"),
  );
  const named = secrets
    .map((name) => agentSchema.parse(name.slice(0, -".secret".length)))
    .filter((each) => each !== author);
  const kept = await Promise.all(
    named.map(async (each) => ((await evoluFileOf(folder, each)) === null ? null : each)),
  );
  return kept.filter((each) => each !== null);
};

/**
 * Opens `DevParityStore`: SQLite, the author's own Evolu database (on their relay), then every
 * other author's in the folder, to read only. An author with a secret and no database yet is left
 * out, so no file is made for them.
 */
export const openDevParityStore = async <S extends FactSchemas<S>>(
  options: ParityOptions<S>,
): Promise<FactStore<S>> => {
  const { schemas, evoluFolder: folder, author } = options;
  const sqlite = openSqliteStore(schemas.sqlite, options.sqliteFile, author);
  const own = await openEvoluStore(schemas.evolu, {
    folder,
    author,
    relay: options.relay,
  });
  const others: FactStore<S>[] = [];
  for (const other of await othersIn(folder, author)) {
    others.push(await openEvoluReader(schemas.evolu, { folder, author: other }));
  }
  return devParityStore({ sqlite, own, others });
};
