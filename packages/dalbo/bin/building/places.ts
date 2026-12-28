import { join } from "node:path";
import type { ShownWords } from "dalbo-brands";
import { type FilePath, filePathSchema, type Timestamp, timestampSchema } from "dalbo-facts";
import type { Build } from "#src/workspace/shipped/build.contract.ts";

/** Where a build is made from, and where it goes (slices 045b and 045d). */

export const PACKAGE = filePathSchema.parse(join(import.meta.dirname, "..", ".."));
export const ROOT = filePathSchema.parse(join(PACKAGE, "..", ".."));
export const LOCKFILE = "pnpm-lock.yaml";

/** `dist/`, or a folder in place of it that a test names, so no test writes in the checkout's own. */
const { TEST_DALBO_DIST_DIR } = process.env;
export const DIST = filePathSchema.parse(TEST_DALBO_DIST_DIR ?? join(PACKAGE, "dist"));

/** Each bin a person or a hook runs. */
export const BINS = ["dalbo", "pollHook", "commitMsg", "scrubCheck"];
/** What dalbo reads as it runs, each where the source has it. */
export const PARTS = ["defaults", "schemas", "skills"];

/** What a build says of itself before it's built. */
export type Begun = Pick<Build, "commit" | "from" | "builtAt">;
export const now = (): Timestamp => timestampSchema.parse(new Date().toISOString());

/** `path` in `folder`. */
export const inside = (folder: FilePath, ...path: readonly FilePath[number][]): FilePath =>
  filePathSchema.parse(join(folder, ...path));

/** Nothing is built, and `why` is what whoever builds has to put right. */
export const refuse: (why: ShownWords) => never = (why) => {
  // fails: a person's to put right, said by Node as it ends
  throw new Error(why);
};
