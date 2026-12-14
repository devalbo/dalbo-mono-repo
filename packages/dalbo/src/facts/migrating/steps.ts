import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import { sha256Of } from "../export/manifest.ts";
import { timestampSchema } from "../kinds/brands.ts";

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
export const rebuiltStoreSchema = z.enum(["sqlite", "evolu"]);
export type RebuiltStore = Inferred<typeof rebuiltStoreSchema>;

export const stepsSchema = z.strictObject({
  /** When the first run made the review: its one time, at `review.md`'s top too (G4). */
  madeAt: timestampSchema,
  hash: reviewHashSchema,
  /** The stores the first run read: each to be rebuilt from this review. */
  stores: z.array(rebuiltStoreSchema).min(1),
  /** Those rebuilt, their config's version written. */
  rebuilt: z.array(rebuiltStoreSchema),
  /**
   * A store between its moves, and the folder in `backups/` its old one goes to, chosen before
   * the first: written before the old store is touched, cleared once its config's version is.
   */
  moving: z.strictObject({ store: rebuiltStoreSchema, aside: z.string().min(1) }).nullable(),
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
