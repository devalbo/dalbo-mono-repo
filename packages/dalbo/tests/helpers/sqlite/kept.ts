import { TEN_SECONDS } from "dalbo-facts";
import { NODE_TIMING } from "dalbo-facts/shared-test";
import { factsGiven } from "#shared-test/opening.ts";
import { copiedBy } from "#src/adapters/opening/copied.ts";
import type { Making } from "#src/adapters/opening/make.ts";
import { evoluKeepingsBy } from "#src/adapters/node/kept/evoluIn.ts";
import { relayCopiedWithin } from "#src/adapters/node/kept/relayCopied.ts";
import { rewriteFilesFor } from "#src/adapters/node/migrating/rewriteFiles.ts";
import { DALBO_SQLITE, knownMigrations, sqliteKeeping } from "dalbo-store-sqlite";

/** SQLite's store in a folder, as `adapters` gives it, waiting ten seconds and told to nobody. */
export const keptIn = sqliteKeeping(DALBO_SQLITE, {
  lockWait: TEN_SECONDS,
  timing: NODE_TIMING,
});

/** What a store is made and brought up with in a test: real processes, and SQLite's. */
export const MAKING: Making = {
  ...evoluKeepingsBy(factsGiven({})),
  sqliteIn: keptIn,
  relayCopied: relayCopiedWithin(TEN_SECONDS),
  rewriteFiles: rewriteFilesFor(knownMigrations(DALBO_SQLITE.migrations)),
};
/** What copies each store for a backup of it, by the same. */
export const COPYING = copiedBy(MAKING);
