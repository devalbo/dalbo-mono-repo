import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { evoluAuthorsIn, openEvoluReader } from "../facts/evoluReader.ts";
import { DALBO_EVOLU, evoluFolderSchema, openEvoluStore } from "../facts/evoluStore.ts";
import { relayFolderSchema, startRelay } from "../facts/relay.ts";
import { DALBO_SQLITE, openSqliteStore, sqliteFileSchema } from "../facts/sqliteStore.ts";
import { STORE_FILES } from "../facts/storeWhere.ts";
import { holdingLock, StoreLocked } from "../facts/layout/lock.ts";
import { lookAt } from "../facts/layout/look.ts";
import { makeStore, writeConfig } from "../facts/layout/make.ts";
import { knownMigrations } from "../facts/layout/migrations.ts";
import type { Facts } from "./ports.ts";

/** Something that says when to stop: the process, which hears SIGINT and SIGTERM. */
export interface Stopper {
  readonly once: (signal: "SIGINT" | "SIGTERM", listener: () => void) => unknown;
}

/** Resolves on the first of SIGINT or SIGTERM. */
export const untilStopped = (stopper: Stopper): Promise<void> =>
  new Promise((resolve) => {
    stopper.once("SIGINT", resolve);
    stopper.once("SIGTERM", resolve);
  });

/** SQLite in `folder`, making the folder: the pair's, with its held write. */
const openSqlite: Facts["openSqlite"] = async (folder, author) => {
  await mkdir(folder, { recursive: true });
  return openSqliteStore(
    DALBO_SQLITE,
    sqliteFileSchema.parse(join(folder, STORE_FILES.sqlite)),
    author,
  );
};

/** The lock held while `body` runs; not held, said, when another kept it past the wait. */
const holding: Facts["holdingLock"] = async (folder, body, waitMs) => {
  await mkdir(folder, { recursive: true });
  try {
    return { held: true, value: await holdingLock(folder, body, waitMs) };
  } catch (error) {
    if (error instanceof StoreLocked) return { held: false };
    throw error;
  }
};

/**
 * The stores on this machine, under one folder, each named after dalbo (storeWhere.ts): SQLite in
 * `dalbo-db.sqlite`, Evolu in `dalbo-db-evolu/` (an author's database and secret each, and the
 * group's secret), the relay in `dalbo-db-relay/`. `parity` is opened over these, by `parityOver`
 * (parity.ts), so each store is timed apart.
 */
export const factsOver = (stopper: Stopper): Facts => {
  return {
    known: knownMigrations(DALBO_SQLITE.migrations),
    look: (folder) => lookAt(folder),
    holdingLock: holding,
    make: makeStore,
    writeConfig,
    openSqlite,
    open: async (folder, { kind, author, relay }) => {
      if (kind === "sqlite") {
        return openSqlite(folder, author);
      }
      await mkdir(folder, { recursive: true });
      const evoluFolder = evoluFolderSchema.parse(join(folder, STORE_FILES.evolu));
      if (kind === "reader") {
        return openEvoluReader(DALBO_EVOLU, { folder: evoluFolder, author });
      }
      if (kind === "evolu") {
        return openEvoluStore(DALBO_EVOLU, { folder: evoluFolder, author, relay });
      }
      throw new Error("parity is opened over the stores, by parityOver");
    },
    authorsIn: (folder) => evoluAuthorsIn(evoluFolderSchema.parse(join(folder, STORE_FILES.evolu))),
    serveRelay: async (folder, port, started) => {
      const relay = await startRelay(
        relayFolderSchema.parse(join(folder, STORE_FILES.relay)),
        port,
      );
      started(relay.address);
      await untilStopped(stopper);
      await relay.stop();
    },
  };
};
