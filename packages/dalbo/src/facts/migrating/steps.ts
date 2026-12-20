import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import { sha256Of } from "../export/manifest.ts";
import { timestampSchema } from "../kinds/brands.ts";
import { migrationNameSchema } from "../layout/config.ts";
import type { HeldStore } from "../storeWhere.ts";

/**
 * Where a rebuild stands (slice-003a2a, implementation 5): `steps.json` in `dalbo-store-migrating/`,
 * beside `old.zip`, `new.zip` and `review.md`. Written by the first run; by the second, before the
 * old store is moved and once its config's version is written, so a stop between the two moves is
 * known (M4) and the next second run makes the moves that are left.
 */

/** The start of `new.zip`'s SHA-256: what a person read, given back to build only that. */
export const reviewHashSchema = defaultBranded(
  "ReviewHash",
  z.string().regex(/^[0-9a-f]{12}$/u, "a review's hash is 12 lowercase hex digits"),
).schema();
export type ReviewHash = Inferred<typeof reviewHashSchema>;

/** A review's hash: the first 12 of `new.zip`'s SHA-256. */
export const reviewHashOf = async (newZip: Uint8Array): Promise<ReviewHash> =>
  reviewHashSchema.parse((await sha256Of(newZip)).slice(0, 12));

/** The stores a rebuild takes, one a second run. */
const REBUILT_STORES = ["sqlite", "evolu"] as const satisfies readonly HeldStore[];
export const rebuiltStoreSchema = z.enum(REBUILT_STORES);
export type RebuiltStore = Inferred<typeof rebuiltStoreSchema>;

/**
 * The migration that rebuilds (slice-003a2a, implementation 5): a store missing it is brought up by
 * the two runs, never in place; a later one that only adds is run in place, as before.
 */
export const REBUILDS = migrationNameSchema.parse("20261214020800_facts");

/** The migration that rewrites the old sliks' rows into the new schema (slice-012c, R8). */
export const REWRITES = migrationNameSchema.parse("20261220162356_facts");

/** A hash as a person gives it to `--reviewed`: any hex, held against the review's own. */
export const givenHashSchema = defaultBranded(
  "GivenHash",
  z.string().regex(/^[0-9a-f]{1,64}$/u, "a review's hash is lowercase hex digits"),
).schema();
export type GivenHash = Inferred<typeof givenHashSchema>;

/** A store and the folder in `backups/` its old one goes to, chosen before it's moved. */
const asideSchema = z.strictObject({ store: rebuiltStoreSchema, aside: z.string().min(1) });
export type Aside = Inferred<typeof asideSchema>;

export const stepsSchema = z.strictObject({
  /** When the first run made the review: its one time, at `review.md`'s top too (G4). */
  madeAt: timestampSchema,
  hash: reviewHashSchema,
  /** The stores the first run read: each to be rebuilt from this review. */
  stores: z.array(rebuiltStoreSchema).min(1),
  /** Those rebuilt, their config's version written, each with where its old one went. */
  rebuilt: z.array(asideSchema),
  /**
   * A store between its moves, written before the old store is touched, cleared once its config's
   * version is: a command finding it is refused `STORE_PARTWAY`.
   */
  moving: asideSchema.nullable(),
});
export type Steps = Inferred<typeof stepsSchema>;

/** `steps.json`'s text, as it's written. */
export const stepsText = (steps: Steps): string => `${JSON.stringify(steps, null, 2)}\n`;

/** `steps.json` read: the steps, or null when its text isn't theirs. */
export const stepsOf = (text: string): Steps | null => {
  try {
    const parsed = stepsSchema.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
};
