import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { openEvoluStore } from "../facts/evoluStore.ts";
import { startRelay } from "../facts/relay.ts";
import { openSqliteStore } from "../facts/sqliteStore.ts";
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
 * The stores on this machine, under one folder: SQLite in `facts.sqlite`, Evolu in `evolu/` (an
 * author's database and secret each, and the group's secret), the relay in `relay/`.
 */
export const factsOver = (stopper: Stopper): Facts => ({
  open: async (dir, choice) => {
    await mkdir(dir, { recursive: true });
    return choice.kind === "sqlite"
      ? openSqliteStore(join(dir, "facts.sqlite"), choice.author)
      : openEvoluStore({
          dir: join(dir, "evolu"),
          author: choice.author,
          ...(choice.relay === undefined ? {} : { relay: choice.relay }),
        });
  },
  serveRelay: async (dir, port, started) => {
    const relay = await startRelay(join(dir, "relay"), port);
    started(relay.url);
    await untilStopped(stopper);
    await relay.stop();
  },
});
