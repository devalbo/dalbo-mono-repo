import type { FactSchemas, HeldStore } from "dalbo-facts";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  type ListFound,
  type Migration,
  migrationNameSchema,
  storeSaidSchema,
  type WriteHoldingStore,
} from "./storeKeeping.contract.ts";
import { storeProblemSchema } from "./storeProblem.ts";

/**
 * slice-062: a store's own list of migrations, held to this dalbo's wherever its files are used. By cl-albo1, 2026-12-28, the fourth version. In
 * `packages/store-interface/src/`, beside `StoreKeeping`. SQLite's store is the first to hold its own so.
 */

/** Why the store isn't this dalbo's to use. */
export const listDiffersSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("missing"), found: z.enum(["no-file", "none"]) }),
  /** `problem` is as slice-033d2 put it in `ListFound`: what a trouble report says of it (cl-rv1/972). */
  z.strictObject({
    is: z.literal("unreadable"),
    why: storeSaidSchema,
    problem: storeProblemSchema,
  }),
  /** What it hasn't got, of this dalbo's, in order. */
  z.strictObject({ is: z.literal("older"), missing: z.array(migrationNameSchema).min(1) }),
  /** The first this dalbo doesn't know, or knows by another hash. */
  z.strictObject({ is: z.literal("diverged"), unknown: migrationNameSchema }),
]);
export type ListDiffers = Inferred<typeof listDiffersSchema>;

/** Null where the two are the same, each and in order. `own` is never empty. */
export type ListHeldTo = (found: ListFound, own: readonly Migration[]) => ListDiffers | null;

/**
 * Thrown by the store's open, by each read and by each write, before any row is read or written; by a write inside its transaction, which
 * is undone. `dalbo` refuses the command with it, in the plan's words.
 */
export interface StoreListDiffers extends Error {
  readonly name: "StoreListDiffersError";
  /** Which store it is (slice-062d): said in its message too. */
  readonly store: HeldStore;
  readonly differs: ListDiffers;
}

/**
 * What `StoreKeeping`'s `opened` gives from here on: its list held to this dalbo's as it opens, and at each read and write. Opening it makes no file.
 * `stillItsList` holds it again, under the folder's lock, for `stillCurrent`. Each is rejected with `StoreListDiffers`.
 */
export interface ListHeldStore<S extends FactSchemas<S>> extends WriteHoldingStore<S> {
  readonly stillItsList: () => Promise<void>;
}
