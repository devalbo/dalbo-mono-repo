import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { DALBO_EVOLU, evoluFolderSchema, openEvoluStore } from "../facts/evoluStore.ts";
import { relayFolderSchema, startRelay } from "../facts/relay.ts";
import { DALBO_SQLITE, openSqliteStore, sqliteFileSchema } from "../facts/sqliteStore.ts";
import { STORE_FILES } from "../facts/storeWhere.ts";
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

/**
 * The stores on this machine, under one folder, each named after dalbo (storeWhere.ts): SQLite in
 * `dalbo-db.sqlite`, Evolu in `dalbo-db-evolu/` (an author's database and secret each, and the
 * group's secret), the relay in `dalbo-db-relay/`.
 */
export const factsOver = (stopper: Stopper): Facts => ({
  open: async (folder, choice) => {
    await mkdir(folder, { recursive: true });
    return choice.kind === "sqlite"
      ? openSqliteStore(
          DALBO_SQLITE,
          sqliteFileSchema.parse(join(folder, STORE_FILES.sqlite)),
          choice.author,
        )
      : openEvoluStore(DALBO_EVOLU, {
          folder: evoluFolderSchema.parse(join(folder, STORE_FILES.evolu)),
          author: choice.author,
          relay: choice.relay,
        });
  },
  serveRelay: async (folder, port, started) => {
    const relay = await startRelay(relayFolderSchema.parse(join(folder, STORE_FILES.relay)), port);
    started(relay.address);
    await untilStopped(stopper);
    await relay.stop();
  },
});
