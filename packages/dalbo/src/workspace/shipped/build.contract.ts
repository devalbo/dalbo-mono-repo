import { counted, defaultBranded, type Inferred, type ShownWords } from "dalbo-brands";
import { commitSchema, timestampSchema } from "dalbo-facts";
import { z } from "zod";

/**
 * slice-045b: dalbo is built, and each build says what it is. By cl-albo1, 2026-12-24 (devalbo, 2026-12-23: "build time, git
 * hash, some type of date/timestamp should be the main build identifiers"). In `packages/dalbo/src/build/`.
 */

/**
 * SHA-256 of each file in `dist/` but `build.json`, by path in byte order, and of the lockfile's text, which isn't shipped.
 * The time and the commit aren't in it, so the same code has the same one. Exact for our own code: the outside libraries are
 * installed by whoever installs dalbo (cl-rp1/512#4).
 */
export const builtContentSchema = defaultBranded(
  "BuiltContent",
  z.string().regex(/^[0-9a-f]{64}$/u),
).schema();
export type BuiltContent = Inferred<typeof builtContentSchema>;

/** Whether what was built is what's on `main`: only `landed` may touch a store others share. `uncommitted` counts the lockfile too. */
export const builtFromSchema = z.enum(["landed", "not-on-main", "uncommitted", "archived"]);
export type BuiltFrom = Inferred<typeof builtFromSchema>;

/** `dist/build.json`, written last, by the one command that builds. */
export const buildSchema = z.strictObject({
  builtAt: timestampSchema,
  commit: commitSchema,
  from: builtFromSchema,
  content: builtContentSchema,
  files: counted("how many files are in its content", z.number().int().positive()),
});
export type Build = Inferred<typeof buildSchema>;

/**
 * Which dalbo is running. A build knows it is one by a constant the build puts in, so one whose `build.json` is gone or can't be
 * read is never taken for the source, or for one that's released: it's refused on a store others share (cl-rp1/512#1).
 */
export type RunningDalbo =
  | { readonly kind: "built"; readonly build: Build }
  | { readonly kind: "built-unknown"; readonly why: ShownWords }
  | { readonly kind: "source"; readonly commit: Inferred<typeof commitSchema> | null };

/** `dalbo --version`, one line, for a person and to paste in a message. */
export type VersionLine = (running: RunningDalbo) => ShownWords;
