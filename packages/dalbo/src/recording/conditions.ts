import type { Context } from "#src/adapters/ports.ts";
import type { RunningDalbo } from "#src/workspace/shipped/build.contract.ts";
import type { Usage } from "#src/cli/words.ts";
import {
  type Blob,
  blobSchema,
  type DalboVersion,
  dalboVersionSchema,
  type MachineName,
  machineNameSchema,
} from "dalbo-facts";

/** What's the same for every row a run keeps: which dalbo, which catalog, which machine. */
export interface Conditions {
  readonly dalboVersion: DalboVersion;
  readonly catalogBlob: Blob;
  readonly machineName: MachineName;
}

/** dalbo's version where it can't say: the source under `TEST_DALBO_STORE_DIR` or in no checkout, or a build that doesn't know. */
const NO_VERSION = "0".repeat(40);

/** What's kept of which dalbo ran: its commit alone (slice-045b, Design 12). */
const commitKeptOf = (running: RunningDalbo): DalboVersion => {
  if (running.kind === "built") return dalboVersionSchema.parse(running.build.commit);
  return dalboVersionSchema.parse(
    running.kind === "source" ? (running.commit ?? NO_VERSION) : NO_VERSION,
  );
};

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
 * The run's conditions (chosen 16): dalbo's commit, its build's or its checkout's, and
 * forty zeros where it can't say; the catalog as the SHA-256 of the usage made from it
 * (slice-016a, step 5); `DALBO_MACHINE`, or
 * `unnamed`.
 */
export const conditionsOf = async (ctx: Context, usage: Usage): Promise<Conditions> => {
  const running = await ctx.code.running(ctx.env.dalboFolder);
  return {
    dalboVersion: commitKeptOf(running),
    catalogBlob: await blobOf("SHA-256", new TextEncoder().encode(usage)),
    machineName: machineNameSchema.parse((ctx.env.machine ?? UNNAMED).slice(0, 250)),
  };
};
