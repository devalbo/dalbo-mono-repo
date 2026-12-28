import { TEN_SECONDS } from "dalbo-facts";
import { NODE_TIMING } from "dalbo-facts/shared-test";
import { nodeProcesses } from "#src/adapters/node.ts";
import type { Making } from "#src/facts/layout/make.ts";
import { DALBO_SQLITE, sqliteKeeping } from "dalbo-store-sqlite";

/** SQLite's store in a folder, as `adapters` gives it, waiting ten seconds and told to nobody. */
export const keptIn = sqliteKeeping(DALBO_SQLITE, {
  lockWait: TEN_SECONDS,
  timing: NODE_TIMING,
});

/** What a store is made and brought up with in a test: real processes, and SQLite's. */
export const MAKING: Making = { running: nodeProcesses.running, sqliteIn: keptIn };
