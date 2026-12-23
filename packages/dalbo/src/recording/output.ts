import type { ShownWords } from "dalbo-brands";
import { type Context } from "../adapters/ports.ts";
import { type FilePath, filePathSchema } from "../facts/basics/paths.ts";
import { type Blob, type DocLocation, docLocationSchema } from "../facts/kinds/brands.ts";
import { type RepoId, sharedBaseOf } from "../facts/storeWhere.ts";
import { blobOf } from "./conditions.ts";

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
  return { location, blob: await gitBlobOf(bytes) };
};
