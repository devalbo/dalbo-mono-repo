import { devParityStore } from "#src/facts/devParityStore.ts";
import { COMBINING, saidAs, sqliteInMemory } from "#shared-test/saidAs.ts";
import type { JsonStore } from "dalbo-store-json";
import {
  type DalboFacts,
  FACTS,
  type FactId,
  type Agent,
  agentSchema,
  type FactStore,
  type HeldStore,
  JSONL_FS,
} from "dalbo-facts";
import type { SqliteStore } from "dalbo-store-sqlite";
import type { StoreSeen } from "#src/facts/layout/version.ts";
import { jsonStorage } from "#tests/helpers/jsonStores.ts";
import { type JsonStorage, type MemoryFileOps } from "dalbo-store-json/shared-test";
import { configOf } from "#tests/helpers/storeConfigs.ts";
import { memoryStore, type MemoryStore, type Row } from "dalbo-facts/shared-test";

/** `DevParityStore` over stores in memory, two or three of them (slice-003a3, Design 5 and chosen 1). */

/** A store folder set up as the trio, every store there, for the fake context's `seen`. */
export const TRIO_SEEN: StoreSeen = {
  config: { is: "read", repoId: null, config: configOf("trio", null) },
  sqlite: "there",
  evolu: "there",
  [JSONL_FS]: "there",
};

const AUTHOR = agentSchema.parse("agent-a");

/** Each store's own fault, and what's seen as a write goes by; none unless given. */
export interface TrioOptions {
  /** The stores there are: all three unless given. */
  readonly over?: readonly HeldStore[];
  /** SQLite's COMMIT fails. */
  readonly failingCommit?: () => boolean;
  /** Run as Evolu is asked to write, before it does: throws to refuse it. */
  readonly atEvolu?: () => void;
  /** Run as SQLite's write, or its `exclusive`, opens. */
  readonly atSqlite?: () => void;
  /** Run in SQLite's write once the others have stored, before its COMMIT: throws to fail it there. */
  readonly afterOthers?: () => void;
}

export interface Trio {
  readonly parity: FactStore<DalboFacts>;
  readonly sqlite: FactStore<DalboFacts>;
  readonly evolu: FactStore<DalboFacts>;
  readonly json: JsonStore<DalboFacts>;
  readonly storage: JsonStorage;
  /** The file operations of the JSON store the trio writes through: stop them, or read them. */
  readonly ops: MemoryFileOps;
  /** The three opened again, as another author, on the same rows and files, with no fault. */
  readonly openAs: (author: Agent) => Promise<FactStore<DalboFacts>>;
}

/** What `run` throws, as a refusal; then what `after` gives. */
const asked = <R>(run: () => void, after: () => Promise<R>): Promise<R> =>
  Promise.resolve().then(() => {
    run();
    return after();
  });

/** `then`, and what's to come right after it. */
const followedBy = (then: () => Promise<void>, after: TrioOptions["afterOthers"]) => async () => {
  await then();
  after?.();
};

/** Evolu's store in memory, `atEvolu` run as it's asked to write. */
const evoluAsked = (alone: MemoryStore<DalboFacts>, atEvolu: () => void) => ({
  ...saidAs("evolu", alone),
  write: (facts: Parameters<typeof alone.write>[0]) => asked(atEvolu, () => alone.write(facts)),
  keep: (rows: Parameters<typeof alone.keep>[0]) => asked(atEvolu, () => alone.keep(rows)),
});

interface AtSqlite {
  readonly atSqlite: () => void;
  readonly afterOthers: TrioOptions["afterOthers"] | undefined;
}
/** SQLite's store in memory, `atSqlite` run as it's asked to write, and `afterOthers` once the others have. */
const sqliteAsked = (
  held: ReturnType<typeof sqliteInMemory>,
  { atSqlite, afterOthers }: AtSqlite,
): SqliteStore<DalboFacts> => ({
  ...held,
  stillItsList: () => Promise.resolve(),
  writeHeld: (facts, then) =>
    asked(atSqlite, () => held.writeHeld(facts, followedBy(then, afterOthers))),
  keepHeld: (rows, then) =>
    asked(atSqlite, () => held.keepHeld(rows, followedBy(then, afterOthers))),
  exclusive: (body) => asked(atSqlite, () => held.exclusive(body)),
});

type Rows = Map<FactId, Row<DalboFacts>>;

export const trioOf = async ({
  over = ["sqlite", "evolu", JSONL_FS],
  failingCommit = () => false,
  atEvolu = () => {},
  atSqlite = () => {},
  afterOthers,
}: TrioOptions = {}): Promise<Trio> => {
  const storage = jsonStorage();
  const sqliteRows: Rows = new Map();
  const evoluRows: Rows = new Map();
  const sqlite = sqliteAsked(sqliteInMemory(sqliteRows, AUTHOR, failingCommit), {
    atSqlite,
    afterOthers,
  });
  const alone = memoryStore(FACTS, evoluRows, AUTHOR, { ownRowsOnly: true });
  const own = evoluAsked(alone, atEvolu);
  const json = await storage.open(AUTHOR);
  const ops = storage.last();
  return {
    parity: devParityStore(
      {
        sqlite: over.includes("sqlite") ? sqlite : null,
        evolu: over.includes("evolu") ? own : null,
        json: over.includes(JSONL_FS) ? json : null,
      },
      COMBINING,
    ),
    sqlite: memoryStore(FACTS, sqliteRows, AUTHOR),
    evolu: alone,
    json: await storage.open(AUTHOR),
    storage,
    ops,
    openAs: async (author) =>
      devParityStore(
        {
          sqlite: sqliteInMemory(sqliteRows, author),
          evolu: saidAs("evolu", memoryStore(FACTS, evoluRows, author, { ownRowsOnly: true })),
          json: await storage.open(author),
        },
        COMBINING,
      ),
  };
};
