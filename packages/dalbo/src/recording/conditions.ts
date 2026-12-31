import type { ShownWords } from "dalbo-brands";
import type { Context } from "#src/adapters/ports.ts";
import type { RunningDalbo } from "#src/workspace/shipped/build.contract.ts";
import type { Usage } from "#src/cli/words.ts";
import {
  type Blob,
  blobSchema,
  type DalboVersion,
  dalboVersionSchema,
  type DocLocation,
  docLocationSchema,
  type FilePath,
  filePathSchema,
  type MachineName,
  machineNameSchema,
  type RepoId,
  sharedBaseOf,
} from "dalbo-facts";

/** What's the same for every row a run keeps: which dalbo, which catalog, which machine. */
export interface Conditions {
  readonly dalboVersion: DalboVersion;
  readonly catalogBlob: Blob;
  readonly machineName: MachineName;
}

/** dalbo's version where it can't say: the source under `TEST_DALBO_STORE_DIR` or in no checkout, or a build that doesn't know. */
export const NO_VERSION = dalboVersionSchema.parse("0".repeat(40));

/** What's kept of which dalbo ran: its commit alone (slice-045b, Design 12). */
const commitKeptOf = (running: RunningDalbo): DalboVersion => {
  if (running.kind === "built") return dalboVersionSchema.parse(running.build.commit);
  return dalboVersionSchema.parse(
    running.kind === "source" ? (running.commit ?? NO_VERSION) : NO_VERSION,
  );
};

/** Which dalbo is asked about: where its code is, and what says which that is. */
interface AskedWhich {
  readonly itself: Pick<Context["itself"], "running">;
  readonly env: Pick<Context["env"], "dalboFolder">;
}

/** Which dalbo runs, as it's kept. */
export const dalboVersionOf = async (ctx: AskedWhich): Promise<DalboVersion> => {
  const running = await ctx.itself.running(ctx.env.dalboFolder);
  return commitKeptOf(running);
};

/** A machine no one has named (slice-013a, Asked 2, settled): `DALBO_MACHINE` unset. */
const UNNAMED = "unnamed";

export const machineNameOf = ({ machine }: Pick<Context["env"], "machine">): MachineName =>
  machineNameSchema.parse((machine ?? UNNAMED).slice(0, 250));

/** A digest of `bytes`, as a blob's hex, by Web Crypto: SHA-256 for the catalog, SHA-1 for git's. */
export const blobOf = async (
  algorithm: "SHA-256" | "SHA-1",
  bytes: Uint8Array<ArrayBuffer>,
): Promise<Blob> => {
  const digest = await crypto.subtle.digest(algorithm, bytes);
  return blobSchema.parse(
    [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join(""),
  );
};

/**
 * The run's conditions (chosen 16): dalbo's commit, its build's or its checkout's, and
 * forty zeros where it can't say; the catalog as the SHA-256 of the usage made from it
 * (slice-016a, step 5); `DALBO_MACHINE`, or
 * `unnamed`.
 */
export const conditionsOf = async (ctx: Context, usage: Usage): Promise<Conditions> => {
  const dalboVersion = await dalboVersionOf(ctx);
  const catalogBlob = await blobOf("SHA-256", new TextEncoder().encode(usage));
  return {
    dalboVersion,
    catalogBlob,
    machineName: machineNameOf(ctx.env),
  };
};

/**
 * A run's output kept as a file, when it's asked for by `--keep-output` (slice-013a, Design 2;
 * implementation, Answered 3): what it printed on stdout, byte for byte, and its git blob.
 */
export interface KeptOutput {
  /** From dalbo's own folder: `outputs/<repo id>/<random>.txt`. */
  readonly location: DocLocation;
  readonly blob: Blob;
}

/**
 * The folder kept outputs are under: beside the store a test gives (its folder's parent), under
 * `DALBO_STORE_DIR`, or else `~/.local/share/dalbo/`; never in a store's folder, as the pending file
 * isn't (chosen 17), so a store's files are its facts alone.
 */
const baseOf = (env: Context["env"]): FilePath => {
  if (env.testStoreDir !== null) {
    return filePathSchema.parse(env.testStoreDir.replace(/\/[^/]*\/?$/u, ""));
  }
  return env.storeDir === null ? sharedBaseOf(env.home) : filePathSchema.parse(env.storeDir);
};

/** The bytes' git blob, as `git hash-object` gives it, by Web Crypto: git is never asked. */
export const gitBlobOf = (bytes: Uint8Array<ArrayBuffer>): Promise<Blob> => {
  const head = new TextEncoder().encode(`blob ${String(bytes.length)}\0`);
  const whole = new Uint8Array(head.length + bytes.length);
  whole.set(head);
  whole.set(bytes, head.length);
  return blobOf("SHA-1", whole);
};

/** Writes what a run printed, each line as it was printed, to a file of its own: where, and its blob. */
export const keepOutput = async (
  ctx: Context,
  repoId: RepoId,
  printed: readonly ShownWords[],
): Promise<KeptOutput> => {
  const location = docLocationSchema.parse(`outputs/${repoId}/${crypto.randomUUID()}.txt`);
  const bytes = new TextEncoder().encode(printed.map((words) => `${words}\n`).join(""));
  await ctx.files.writeBytes(filePathSchema.parse(`${baseOf(ctx.env)}/${location}`), bytes);
  const blob = await gitBlobOf(bytes);
  return { location, blob };
};
