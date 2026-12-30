import { appendFile, mkdir, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { JSONL_FS, jsonRootSchema, type OldRow } from "dalbo-facts";
import { jsonFilesAt, lineOf, logOf, placedSchema } from "dalbo-store-json";
import { VERSION_4 } from "dalbo-store-sqlite/shared-test";
import { rewriteOld } from "#src/facts/migrating/rewrite.ts";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { logsOf, rootOf } from "#tests/helpers/jsonStoreHeld.ts";
import { OLD_MESSAGES, REWRITER, VK7 } from "#tests/helpers/older/oldMessages.ts";
import {
  entryWith,
  storesChanged,
} from "#tests/integration/steps/storeVersions/storeVersionSteps.ts";

/** The five old rows by their letters, as the feature names them, and a scenario's JSON store with them in it (slice-062h). */

export type OldLetter = "A" | "B" | "C" | "D" | "E";
/** A store that lacks none of them. */
export const NONE: readonly OldLetter[] = [];
/** The migration before the one that rewrites the old rows. */
export const OLDER = VERSION_4.at(5);

export const isLetter = (row: Pick<OldRow, "id">, letters: readonly OldLetter[]): boolean =>
  letters.some((letter) => row.id.startsWith(letter));
export const without = (lacks: readonly OldLetter[]): readonly OldRow[] =>
  OLD_MESSAGES.filter((row) => !isLetter(row, lacks));

/** `rows` written in the JSON store's logs, each in its own, as a line of an older dalbo's. */
export const inLogs = async (
  world: Scenario,
  rows: readonly Pick<OldRow, "type" | "id" | "author" | "fields">[],
): Promise<void> => {
  const files = jsonFilesAt(jsonRootSchema.parse(rootOf(world.folder)));
  for (const { type, id, author, fields } of rows) {
    const log = files.at(logOf(placedSchema.parse({ ...fields, type })));
    await mkdir(dirname(log), { recursive: true });
    await appendFile(log, lineOf({ ...fields, type, id, author }));
  }
};

export const olderJson = async (world: Scenario, lacks: readonly OldLetter[]): Promise<void> => {
  await rm(join(logsOf(world.folder), "days"), { recursive: true, force: true });
  await inLogs(world, without(lacks));
  await storesChanged(world, entryWith(JSONL_FS, { version: OLDER }));
};

/** `rows` as this dalbo brings them up, each as a row of a log. */
export const broughtUp = async (rows: readonly OldRow[]): Promise<readonly OldRow[]> => {
  const { written } = await rewriteOld(rows, { ...REWRITER, runner: VK7 });
  return written.map(({ fact: { type, ...fields }, id, author }) => ({ type, id, author, fields }));
};
