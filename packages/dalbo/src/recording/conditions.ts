import type { Context } from "../adapters/ports.ts";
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

/** SHA-256 of `text`, as hex, by Web Crypto. */
const sha256Of = async (text: string): Promise<string> =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

/**
 * The run's conditions (chosen 16): dalbo's commit, read from its checkout's files, forty zeros
 * under `TEST_DALBO_STORE_DIR` or in none; the catalog as the usage's SHA-256; `DALBO_MACHINE`, or
 * `unnamed`.
 */
export const conditionsOf = async (ctx: Context, usage: string): Promise<Conditions> => {
  const commit =
    ctx.env.testStoreDir === null ? await ctx.code.dalboCommit(ctx.env.dalboFolder) : null;
  return {
    dalboVersion: dalboVersionSchema.parse(commit ?? NO_VERSION),
    catalogBlob: blobSchema.parse(await sha256Of(usage)),
    machineName: machineNameSchema.parse((ctx.env.machine ?? UNNAMED).slice(0, 250)),
  };
};
