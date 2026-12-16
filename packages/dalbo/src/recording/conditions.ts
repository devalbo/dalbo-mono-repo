import type { Context } from "../adapters/ports.ts";
import type { Usage } from "../cli/words.ts";
import {
  type Blob,
  blobSchema,
  type DalboVersion,
  dalboVersionSchema,
  type MachineName,
  machineNameSchema,
} from "../facts/kinds/brands.ts";

/** What's the same for every row a run keeps: which dalbo, which catalog, which machine. */
export interface Conditions {
  readonly dalboVersion: DalboVersion;
  readonly catalogBlob: Blob;
  readonly machineName: MachineName;
}

/** dalbo's version where it isn't read: under `TEST_DALBO_STORE_DIR`, or in no checkout. */
const NO_VERSION = "0".repeat(40);

/** A machine no one has named (slice-013a, Asked 2, settled): `DALBO_MACHINE` unset. */
const UNNAMED = "unnamed";

/** A digest of `bytes`, as a blob's hex, by Web Crypto: SHA-256 for the catalog, SHA-1 for git's. */
export const blobOf = async (
  algorithm: "SHA-256" | "SHA-1",
  bytes: Uint8Array<ArrayBuffer>,
): Promise<Blob> =>
  blobSchema.parse(
    [...new Uint8Array(await crypto.subtle.digest(algorithm, bytes))]
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join(""),
  );

/**
 * The run's conditions (chosen 16): dalbo's commit, read from its checkout's files, forty zeros
 * under `TEST_DALBO_STORE_DIR` or in none; the catalog as the SHA-256 of the usage made from it
 * (slice-016a, step 5); `DALBO_MACHINE`, or
 * `unnamed`.
 */
export const conditionsOf = async (ctx: Context, usage: Usage): Promise<Conditions> => {
  const commit =
    ctx.env.testStoreDir === null ? await ctx.code.dalboCommit(ctx.env.dalboFolder) : null;
  return {
    dalboVersion: dalboVersionSchema.parse(commit ?? NO_VERSION),
    catalogBlob: await blobOf("SHA-256", new TextEncoder().encode(usage)),
    machineName: machineNameSchema.parse((ctx.env.machine ?? UNNAMED).slice(0, 250)),
  };
};
