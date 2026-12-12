import { randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import {
  AppName,
  createAppOwner,
  createEvolu,
  createOwnerWebSocketTransport,
  createQueryBuilder,
  createRun,
  createSharedOwner,
  type Evolu,
  OwnerSecret,
  RelayUrl,
  type SharedOwner,
} from "@evolu/common";
import {
  type EvoluDeps,
  relaySyncStateToStatus,
  type SyncState,
  syncStateToRelaySyncStates,
} from "@evolu/common/local-first";
import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import { nodeEvoluDeps } from "./evoluNode.ts";
import { EVOLU_TABLES, type EvoluTables, FACT_ROW_ID, type FactRowId } from "./evoluTables.ts";
import type { RelayAddress } from "./relay.ts";
import type { Agent } from "./sliceSchema.ts";
import {
  type DalboFacts,
  FACTS,
  type FactId,
  type FactOf,
  type FactSchemas,
  type FactShape,
  type FactTypeName,
  factTypeNameSchema,
  type FieldName,
  fieldNameSchema,
  parseStored,
} from "./schema.ts";
import { type FactStore, withIds, writtenOf } from "./store.ts";
import { settlesBatch, waitFor } from "./waitFor.ts";

/** The Evolu store's folder: the store folder's `dalbo-db-evolu`. */
export const evoluFolderSchema = defaultBranded("EvoluFolder", z.string().min(1)).schema();
export type EvoluFolder = Inferred<typeof evoluFolderSchema>;

/** A file that keeps one secret: an author's, or the group's. */
const secretFileSchema = defaultBranded("SecretFile", z.string().min(1)).schema();
type SecretFile = Inferred<typeof secretFileSchema>;

/** What an Evolu store is opened with: the fact schemas, and the tables made from them. */
export interface EvoluSchema<S extends FactSchemas<S>> {
  readonly facts: S;
  readonly tables: EvoluTables<S>;
}

/** dalbo's facts, as the Evolu store keeps them. */
export const DALBO_EVOLU: EvoluSchema<DalboFacts> = { facts: FACTS, tables: EVOLU_TABLES };

/**
 * Evolu's view of any store's tables: each a fact type's text fields, and the id. A store is
 * generic over its schema, and Evolu's own types check a schema they can see whole, so the store
 * hands Evolu its tables as this, which every `EvoluTables<S>` is.
 */
type AnyTables = { readonly [type: string]: FactShape & { readonly id: FactRowId } };
type FactsEvolu = Evolu<AnyTables>;

/** What each author's Evolu app (and so their database file) is named after, with their name. */
export const APP_PREFIX = "dalbo-db";

/** How long a store waits for the relay before it reads, or before it closes after a write. */
const SYNC_WAIT_MS = 5000;

/** A secret kept in a file only this user can read, made on first use. */
const secretIn = async (file: SecretFile): Promise<OwnerSecret> => {
  const made = randomBytes(32).toString("base64url");
  await writeFile(file, made, { mode: 0o600, flag: "wx" }).catch((error: unknown) => {
    // Another agent made it first: theirs is the one.
    if (!(error instanceof Error && "code" in error && error.code === "EEXIST")) {
      throw error;
    }
  });
  const text = await readFile(file, "utf8");
  return OwnerSecret.orThrow(new Uint8Array(Buffer.from(text, "base64url")));
};

/** The rows of the group's own facts in one table: not deleted, which dalbo never does anyway. */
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
  );

/** The ids among these that the group holds already, looked for in every fact type's table. */
const heldIds = async (
  evolu: FactsEvolu,
  tables: AnyTables,
  group: SharedOwner,
  ids: readonly FactId[],
): Promise<ReadonlySet<FactId>> => {
  const wanted = ids.map((raw) => FACT_ROW_ID.orThrow(raw));
  const held = await Promise.all(
    Object.keys(tables).map((raw) => {
      const type = factTypeNameSchema.parse(raw);
      return evolu.loadQuery(
        createQueryBuilder(tables)((db) =>
          db
            .selectFrom(type)
            .select("id")
            .where("ownerId", "=", group.id)
            .where("id", "in", wanted),
        ),
      );
    }),
  );
  const heldSet = new Set<string>(held.flat().map((row) => row.id));
  return new Set(ids.filter((raw) => heldSet.has(raw)));
};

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

const OFFLINE: ReadonlySet<string> = new Set(["Disconnected", "Error"]);
const SETTLED: ReadonlySet<string> = new Set(["Synced", ...OFFLINE]);

/**
 * Asks Evolu to sync the group, then waits until the relay answers that it's synced, the relay
 * can't be reached, or `waitMs` passes. Every store in the process shares one sync state, so a
 * "synced" already there may be an earlier store's: only one that comes after the request counts.
 * Without a relay, facts stay in this author's database and sync the next time it opens.
 */
const syncedOver =
  (evolu: FactsEvolu, deps: EvoluDeps, group: SharedOwner, url: RelayUrl, waitMs: number) =>
  (): Promise<void> => {
    const status = (state: SyncState | null) => relayStatus(state, evolu, group, url) ?? "";
    const waiting = waitFor(
      deps.syncState,
      (state) => SETTLED.has(status(state)),
      waitMs,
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

/** The author's own owner, and the machine's group, from their secrets in the store's folder. */
const ownersIn = async (folder: EvoluFolder, author: Agent) => {
  await mkdir(join(folder, "authors"), { recursive: true });
  const appOwner = createAppOwner(
    await secretIn(secretFileSchema.parse(join(folder, "authors", `${author}.secret`))),
  );
  const group = createSharedOwner(
    await secretIn(secretFileSchema.parse(join(folder, "group.secret"))),
  );
  return { appOwner, group };
};

/** Writes the facts the group doesn't hold yet, in one Evolu batch; gives the ids it wrote. */
const writerOver =
  <S extends FactSchemas<S>>(
    evolu: FactsEvolu,
    tables: AnyTables,
    group: SharedOwner,
    author: Agent,
  ) =>
  async (facts: readonly FactOf<S>[]): Promise<readonly FactId[]> => {
    const ids = withIds(facts);
    const held = await heldIds(evolu, tables, group, [...ids.keys()]);
    const fresh = [...ids].filter(([id]) => !held.has(id));
    await new Promise<void>((resolve, reject) => {
      if (fresh.length === 0) {
        resolve();
      }
      fresh.forEach(([id, { type, ...fields }], index) => {
        evolu.upsert(
          type,
          { ...fields, id: FACT_ROW_ID.orThrow(id), author },
          { owner: group, ...settlesBatch(index, fresh.length, resolve, reject) },
        );
      });
    });
    return fresh.map(([id]) => id);
  };

/** An author's Evolu app over their own database in the store's folder, and how to end it. */
export const appIn = async (tables: AnyTables, folder: EvoluFolder, author: Agent) => {
  const { appOwner, group } = await ownersIn(folder, author);
  // Evolu's Node driver opens `<name>.db` in the working directory; see evoluNode.ts.
  const previous = process.cwd();
  process.chdir(folder);
  const deps = nodeEvoluDeps();
  const run = createRun(deps);
  // The author's own owner stays on this machine: only the group syncs.
  const evolu = await run.ok(
    createEvolu(tables, {
      appName: AppName.orThrow(`${APP_PREFIX}-${author}`),
      appOwner,
      transports: [],
    }),
  );
  const end = async () => {
    await evolu[Symbol.asyncDispose]();
    run[Symbol.dispose]();
    process.chdir(previous);
  };
  return { evolu, deps, group, end };
};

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
    return rows.map((row) => parseStored(fields, row));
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
  options: EvoluStoreOptions,
): Promise<FactStore<S>> => {
  const { folder, author, syncWaitMs = SYNC_WAIT_MS } = options;
  const tables: AnyTables = schema.tables;
  const { evolu, deps, group, end } = await appIn(tables, folder, author);
  const url = RelayUrl.orThrow(options.relay);
  evolu.useOwner(group, {
    transports: [createOwnerWebSocketTransport({ url, ownerId: group.id })],
  });
  const synced = syncedOver(evolu, deps, group, url, syncWaitMs);
  await synced();
  const writeFresh = writerOver<S>(evolu, tables, group, author);
  return {
    write: async (facts) => {
      const added = await writeFresh(facts);
      await synced();
      return writtenOf(facts, added);
    },
    list: listerOver(schema, evolu, group),
    exclusive: (body) => body(),
    close: async () => {
      await synced();
      await end();
    },
  };
};
