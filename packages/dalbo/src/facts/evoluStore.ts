import {
  createOwnerWebSocketTransport,
  createQueryBuilder,
  RelayUrl,
  type SharedOwner,
} from "@evolu/common";
import {
  type EvoluDeps,
  relaySyncStateToStatus,
  type SyncState,
  syncStateToRelaySyncStates,
} from "@evolu/common/local-first";
import { appIn } from "./evolu/app.ts";
import {
  type AnyTables,
  EVOLU_TABLES,
  type EvoluTables,
  type FactsEvolu,
  fromEvolu,
} from "./evolu/evoluTables.ts";
import type { EvoluFolder } from "./evolu/files.ts";
import { madeWhole } from "./evolu/madeWhole.ts";
import type { EvoluStoreGiven } from "./storeHolding.contract.ts";
import { writerOver } from "./evolu/evoluWriter.ts";
import type { RelayAddress } from "./relayAddress.ts";
import type { Agent } from "./sliceSchema.ts";
import {
  type DalboFacts,
  FACTS,
  type FactSchemas,
  type FactTypeName,
  factTypeNameSchema,
  type FieldName,
  fieldNameSchema,
  parseStored,
} from "./schema.ts";
import { type IdOf, withIds } from "./factId.ts";
import type { RepoLists } from "./kinds/lists.ts";
import { checkFacts, checkKept, type FactStore, writtenOf } from "./store.ts";
import { RelaySlow, type TimedWait, type Waited, waitFor } from "./evolu/waitFor.ts";

export { type EvoluFolder, evoluFolderSchema } from "./evolu/files.ts";

/** What an Evolu store is opened with: the fact schemas, and the tables made from them. */
export interface EvoluSchema<S extends FactSchemas<S>> {
  readonly facts: S;
  readonly tables: EvoluTables<S>;
  /** The repo's lists, checked at write alone; dalbo's defaults unless given. */
  readonly lists?: RepoLists;
  /** How the version makes a fact's id: `factId` unless given (version 1's, `v1/`). */
  readonly idOf?: IdOf;
}

/** dalbo's facts, as the Evolu store keeps them. */
export const DALBO_EVOLU: EvoluSchema<DalboFacts> = { facts: FACTS, tables: EVOLU_TABLES };

/** How long a store waits for the relay before it reads, or before it closes after a write. */
const SYNC_WAIT_MS = 5000;

/**
 * The rows of the group's own facts in one table: not deleted, which dalbo never does anyway. Read from
 * the file each time, never Evolu's cache, which another process's write doesn't empty (slice-033, Design 4).
 */
const rowsOf = (
  evolu: FactsEvolu,
  tables: AnyTables,
  group: SharedOwner,
  type: FactTypeName,
  fields: readonly FieldName[],
): Promise<readonly unknown[]> =>
  evolu.loadQuery(
    createQueryBuilder(tables)((db) =>
      db
        .selectFrom(type)
        .select(["id", "author", ...fields])
        .where("ownerId", "=", group.id)
        .where("isDeleted", "is not", 1),
    ),
    { cache: false },
  );

/** This relay's status for the group: syncing, synced, unreachable, or failed. */
const relayStatus = (
  state: SyncState | null,
  evolu: FactsEvolu,
  group: SharedOwner,
  url: RelayUrl,
) =>
  syncStateToRelaySyncStates(state, evolu.name, group.id)
    .filter(({ transport }) => transport.label === url)
    .map((relay) => relaySyncStateToStatus(relay))[0]?.type;

/**
 * Whether this relay's connection is open, `Open`, as against still `Connecting` or gone. Evolu
 * says `Syncing` for both of the first two (`relaySyncStateToStatus`), so a wait timed out is a relay
 * reached and silent only when its connection is open (cl-rp1 msg 97).
 */
const connected = (
  state: SyncState | null,
  evolu: FactsEvolu,
  group: SharedOwner,
  url: RelayUrl,
): boolean =>
  syncStateToRelaySyncStates(state, evolu.name, group.id)
    .filter(({ transport }) => transport.label === url)
    .some(({ transport }) => transport.connection.type === "Open");

const OFFLINE: ReadonlySet<string> = new Set(["Disconnected", "Error"]);
const SETTLED: ReadonlySet<string> = new Set(["Synced", ...OFFLINE]);

/**
 * Asks Evolu to sync the group, then waits until the relay answers that it's synced, the relay
 * can't be reached, or `waitMs` passes. Every store in the process shares one sync state, so a
 * "synced" already there may be an earlier store's: only one that comes after the request counts.
 * Without a relay, facts stay in this author's database and sync the next time it opens.
 */
const syncedOver =
  (evolu: FactsEvolu, deps: EvoluDeps, group: SharedOwner, url: RelayUrl, wait: TimedWait) =>
  (): Promise<Waited> => {
    const status = (state: SyncState | null) => relayStatus(state, evolu, group, url) ?? "";
    const waiting = waitFor(
      deps.syncState,
      (state) => SETTLED.has(status(state)),
      wait,
      (state) => OFFLINE.has(status(state)),
    );
    evolu.requestSync(group.id);
    return waiting;
  };

export interface EvoluStoreOptions {
  /** The store's folder: each author's database, their secrets and the group's. */
  readonly folder: EvoluFolder;
  readonly author: Agent;
  /** The relay to sync through: `DALBO_RELAY`, but for tests. */
  readonly relay: RelayAddress;
  readonly syncWaitMs?: number;
}

/** Every fact of a type the group holds, parsed by its schema. */
export const listerOver =
  <S extends FactSchemas<S>>(
    schema: EvoluSchema<S>,
    evolu: FactsEvolu,
    group: SharedOwner,
  ): FactStore<S>["list"] =>
  async (type) => {
    const fields = schema.facts[type];
    const names = Object.keys(fields.shape).map((raw) => fieldNameSchema.parse(raw));
    const rows = await rowsOf(evolu, schema.tables, group, factTypeNameSchema.parse(type), names);
    return rows.map((row) => parseStored(fields, fromEvolu(fields, row)));
  };

/**
 * The facts in Evolu. Each author is an Evolu app owner with a database of their own,
 * `dalbo-db-<author>-<owner id>.db`; every fact goes into one shared owner, the machine's group,
 * which each author syncs through the relay. A fact written by two authors before they synced is
 * kept once: its id is its content, so both wrote the same row. Evolu has no migrations: it makes
 * the tables `schema.tables` names when it opens (evoluTables.ts). Stores opened together in one
 * process close in the reverse order: each changes the working folder back to the one it found.
 */
export const openEvoluStore = async <S extends FactSchemas<S>>(
  schema: EvoluSchema<S>,
  options: EvoluStoreGiven,
): Promise<FactStore<S>> => {
  const { folder, author, clock, syncWaitMs: waitMs = SYNC_WAIT_MS } = options;
  const tables: AnyTables = schema.tables;
  await madeWhole(tables, { folder, author }, options.running);
  await using opening = new AsyncDisposableStack();
  const { evolu, deps, group } = opening.use(await appIn(tables, folder, author));
  const url = RelayUrl.orThrow(options.relay);
  evolu.useOwner(group, {
    transports: [createOwnerWebSocketTransport({ url, ownerId: group.id })],
  });
  const synced = syncedOver(evolu, deps, group, url, { waitMs, clock });
  // Reached and silent past the wait: refused, never read without the other authors' facts (A17);
  // a connection still being made is a relay not reached, and goes on as an unreachable one does.
  if ((await synced()) === "timed out" && connected(deps.syncState.get(), evolu, group, url)) {
    throw new RelaySlow(url, waitMs);
  }
  // Closed, it syncs first, then ends its app, though that sync fails.
  opening.defer(async () => {
    await synced();
  });
  const opened = opening.move();
  const writeFresh = writerOver<S>(evolu, tables, group, author);
  return {
    batches: "all-or-none",
    write: async (facts) => {
      checkFacts(schema.facts, facts, schema.lists);
      const added = await writeFresh(await withIds(facts, author, schema.idOf));
      await synced();
      return writtenOf(facts, added);
    },
    keep: async (rows) => {
      const theirs = rows.find((row) => row.author !== author);
      if (theirs !== undefined) {
        throw new Error(
          `${theirs.fact.type} ${theirs.id.slice(0, 8)} is ${theirs.author}'s: ${author}'s Evolu database keeps only their own rows`,
        );
      }
      checkKept(schema.facts, rows);
      const added = await writeFresh(new Map(rows.map(({ id, fact }) => [id, fact])));
      await synced();
      return writtenOf(rows, added);
    },
    list: listerOver(schema, evolu, group),
    exclusive: (body) => body(),
    [Symbol.asyncDispose]: () => opened.disposeAsync(),
  };
};
