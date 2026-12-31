import { join } from "node:path";
import { shownWords } from "dalbo-brands";
import { type Commit, type FilePath, filePathSchema, whyOf } from "dalbo-facts";
import type { Files, Itself } from "#src/adapters/ports.ts";
import { buildSchema } from "./build.contract.ts";

declare global {
  /** Put in by the build, and in no source, where it isn't even declared: ask by `typeof` (slice-045b, Design 7). */
  const DALBO_BUILT: true | undefined;
}

/** Whether this code came out of a build. The code itself says, so a build whose `build.json` is gone still knows. */
export const BUILT = typeof DALBO_BUILT !== "undefined";

/** What a build says of itself, beside what it holds. */
export const BUILD_FILE = "build.json";

/**
 * Which dalbo is running, by its own folder. A build reads its `build.json` and never asks git: installed in another repo,
 * it would be told that repo's commit (Design 8). The source is asked for its checkout's, by `sourceCommit`.
 */
export const runningOver =
  (
    built: typeof BUILT,
    readText: Files["readText"],
    sourceCommit: (folder: FilePath) => Promise<Commit | null>,
  ): Itself["running"] =>
  async (folder) => {
    if (!built) {
      const commit = await sourceCommit(folder);
      return { kind: "source", commit };
    }
    const file = filePathSchema.parse(join(folder, BUILD_FILE));
    try {
      const text = await readText(file);
      const read = buildSchema.safeParse(JSON.parse(text));
      return read.success
        ? { kind: "built", build: read.data }
        : { kind: "built-unknown", why: shownWords(`${file} isn't what a build writes`) };
    } catch (error) {
      return { kind: "built-unknown", why: shownWords(`${file} can't be read: ${whyOf(error)}`) };
    }
  };
