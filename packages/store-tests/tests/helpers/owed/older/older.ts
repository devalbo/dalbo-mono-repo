import { once } from "node:events";
import { join } from "node:path";
import {
  FACTS,
  type FactSchema,
  type FactTypeName,
  factTypeNameSchema,
  type FilePath,
  filePathSchema,
  type HeldStore,
  TEN_SECONDS,
} from "dalbo-facts";
import { forked } from "dalbo-facts/shared-test";
import { evoluKeeping, evoluTableOf, EVOLU_TABLES } from "dalbo-store-evolu";
import type { KindsAsWritten, RowAsWritten } from "dalbo-store-interface";
import { EVOLU_GIVEN, type Keeping, keptIn } from "#tests/helpers/owed/keepings.ts";
import { ME } from "#tests/helpers/owed/words.ts";
import { configIn, storeFolderIn } from "#tests/helpers/realStores.ts";
import { type Left, isOld, newOf, OLD_WRITTEN, SLIK_WRITTEN } from "./rows.ts";

/** What this dalbo does with an older one's store (slice-062d). */

const MAIN = filePathSchema.parse(join(import.meta.dirname, "olderMain.ts"));

/** A store in `top` as the older dalbo left it, and named in the folder's config. */
export const olderLeft = async (top: FilePath, store: HeldStore, left: Left): Promise<void> => {
  const older = forked(MAIN, top, store)(ME, TEN_SECONDS);
  const words = new Set<Buffer>();
  older.stderr?.on("data", (chunk: Buffer) => {
    words.add(chunk);
  });
  older.send(left);
  await once(older, "close");
  if (older.exitCode !== 0)
    throw new Error(`the older dalbo failed: ${Buffer.concat([...words]).toString()}`);
  await configIn(top, store);
};

/** This dalbo's tables, and the older one's as well, as `facts migrate` is given them. */
const BOTH_EVOLU = {
  facts: FACTS,
  tables: { ...EVOLU_TABLES, slikWritten: evoluTableOf(OLD_WRITTEN) },
};
/** Every kind either dalbo has, each with every field that either gave it. */
const EITHERS: KindsAsWritten = new Map<FactTypeName, FactSchema>(
  Object.entries({ ...FACTS, slikWritten: OLD_WRITTEN }).map(([kind, schema]) => [
    factTypeNameSchema.parse(kind),
    schema,
  ]),
);

/** `asks` of this dalbo's store in `top`, given the older one's tables too. */
const keptOldIn = <T>(
  top: FilePath,
  store: HeldStore,
  asks: (keeping: Keeping) => Promise<T>,
): Promise<T> =>
  store === "evolu"
    ? asks(evoluKeeping(BOTH_EVOLU, EVOLU_GIVEN)(storeFolderIn(top)))
    : keptIn(top, store, asks);

export const broughtUp = async (top: FilePath, store: HeldStore): Promise<void> => {
  await keptOldIn(top, store, (keeping) => keeping.broughtUp());
};
export const rowsIn = (top: FilePath, store: HeldStore): Promise<readonly RowAsWritten[]> =>
  keptOldIn(top, store, (keeping) => keeping.rowsAsWritten(EITHERS));

/** The old rows of the store in `top` written again, as `facts migrate` asks it: read, the store brought up, and then all of them at once. Only what the store gave is written, so a row it lost stays lost. */
export const rewroteOld = (top: FilePath, store: HeldStore): Promise<void> =>
  keptOldIn(top, store, async (keeping) => {
    const rows = await keeping.rowsAsWritten(EITHERS);
    const old = rows.filter((row) => isOld(row));
    await keeping.broughtUp();
    await keeping.rewritten({
      runner: ME,
      gone: old.map(({ id }) => ({ type: SLIK_WRITTEN, id })),
      rows: old.map((row) => newOf(row)),
    });
  });
