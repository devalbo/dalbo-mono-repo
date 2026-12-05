import { randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import {
  AppName,
  createAppOwner,
  createEvolu,
  createOwnerWebSocketTransport,
  createRun,
  createSharedOwner,
  type Name,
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
import { nodeEvoluDeps } from "./evoluNode.ts";
import { type FactsEvolu, heldIds, listersOf, Schema } from "./evoluTables.ts";
import { upsertFact } from "./evoluWrites.ts";
import type { Fact } from "./schema.ts";
import { type FactStore, withIds } from "./store.ts";
import { settlesBatch, waitFor } from "./waitFor.ts";

/** The relay agents on this machine sync through: `dalbo relay` serves it. */
export const DALBO_RELAY = "ws://localhost:4398/";

/** How long a store waits for the relay before it reads, or before it closes after a write. */
const SYNC_WAIT_MS = 5000;

/** A secret kept in a file only this user can read, made on first use. */
const secretIn = async (path: string): Promise<OwnerSecret> => {
  const made = randomBytes(32).toString("base64url");
  await writeFile(path, made, { mode: 0o600, flag: "wx" }).catch((error: unknown) => {
    // Another agent made it first: theirs is the one.
    if (!(error instanceof Error && "code" in error && error.code === "EEXIST")) {
      throw error;
    }
  });
  const text = await readFile(path, "utf8");
  return OwnerSecret.orThrow(new Uint8Array(Buffer.from(text, "base64url")));
};

/** Writes the facts the group doesn't hold yet, in one Evolu batch; gives how many it wrote. */
const writerOver =
  (evolu: FactsEvolu, group: SharedOwner, by: string) =>
  async (facts: readonly Fact[]): Promise<number> => {
    const ids = withIds(facts);
    const held = await heldIds(evolu, group, [...ids.keys()]);
    const fresh = [...ids].filter(([factIdText]) => !held.has(factIdText));
    if (fresh.length === 0) {
      return 0;
    }
    await new Promise<void>((resolve, reject) => {
      fresh.forEach(([factIdText, fact], index) => {
        upsertFact(
          {
            evolu,
            owner: group,
            id: factIdText,
            by,
            settled: settlesBatch(index, fresh.length, resolve, reject),
          },
          fact,
        );
      });
    });
    return fresh.length;
  };

/** This relay's status for the group: syncing, synced, unreachable, or failed. */
const relayStatus = (state: SyncState | null, name: Name, group: SharedOwner, url: string) =>
  syncStateToRelaySyncStates(state, name, group.id)
    .filter(({ transport }) => transport.label === url)
    .map((relay) => relaySyncStateToStatus(relay))[0]?.type;

const OFFLINE = new Set(["Disconnected", "Error"]);
const SETTLED = new Set(["Synced", ...OFFLINE]);

/**
 * Asks Evolu to sync the group, then waits until the relay answers that it's synced, the relay
 * can't be reached, or `waitMs` passes. Every store in the process shares one sync state, so a
 * "synced" already there may be an earlier store's: only one that comes after the request counts.
 * Without a relay, facts stay in this author's database and sync the next time it opens.
 */
const syncedOver =
  (evolu: FactsEvolu, deps: EvoluDeps, group: SharedOwner, url: string, waitMs: number) =>
  (): Promise<void> => {
    const status = (state: SyncState | null) => relayStatus(state, evolu.name, group, url) ?? "";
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
  readonly dir: string;
  readonly author: string;
  readonly relay?: string;
  readonly syncWaitMs?: number;
}

/**
 * The facts in Evolu. Each author is an Evolu app owner with a database of their own; every fact
 * goes into one shared owner, the machine's group, which each author syncs through the relay. A
 * fact written by two authors before they synced is kept once: Evolu keeps the later write.
 */
export const openEvoluStore = async (options: EvoluStoreOptions): Promise<FactStore> => {
  const { dir, syncWaitMs = SYNC_WAIT_MS } = options;
  await mkdir(join(dir, "authors"), { recursive: true });
  const appOwner = createAppOwner(await secretIn(join(dir, "authors", `${options.author}.secret`)));
  const group = createSharedOwner(await secretIn(join(dir, "group.secret")));
  // Evolu's Node driver opens `<name>.db` in the working directory; see evoluNode.ts.
  const previous = process.cwd();
  process.chdir(dir);
  const deps = nodeEvoluDeps();
  const run = createRun(deps);
  // The author's own owner stays on this machine: only the group syncs.
  const evolu = await run.ok(
    createEvolu(Schema, {
      appName: AppName.orThrow(`dalbo-${options.author}`),
      appOwner,
      transports: [],
    }),
  );
  const url = RelayUrl.orThrow(options.relay ?? DALBO_RELAY);
  evolu.useOwner(group, {
    transports: [createOwnerWebSocketTransport({ url, ownerId: group.id })],
  });
  const synced = syncedOver(evolu, deps, group, url, syncWaitMs);
  await synced();
  const writer = writerOver(evolu, group, options.author);
  const listers = listersOf(evolu, group);
  return {
    write: async (facts) => {
      const written = await writer(facts);
      await synced();
      return { written, skipped: facts.length - written };
    },
    list: (type) => listers[type](),
    exclusive: (body) => body(),
    close: async () => {
      await synced();
      await evolu[Symbol.asyncDispose]();
      run[Symbol.dispose]();
      process.chdir(previous);
    },
  };
};
