import { createHash } from "node:crypto";
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";

/** What the stand-in git keeps between its runs, in a file of its own folder (slice-033b). */

/** A tree: each file's text, by its name from the top. */
const treeSchema = z.record(z.string(), z.string());
export type Tree = z.infer<typeof treeSchema>;

const stateSchema = z.strictObject({
  /** The repo's top, a real path, as git gives it. */
  top: z.string(),
  branch: z.string().nullable(),
  merging: z.boolean(),
  busy: z.boolean(),
  /** What the hook says as it refuses each commit; null, it lets each through. */
  hook: z.string().nullable(),
  /** Whether the next commit's look at the tree waits for the test. */
  pausing: z.boolean(),
  /** The command before this one, by its name: what tells a staging's `write-tree` from a commit's. */
  last: z.string(),
  index: treeSchema,
  commits: z.array(z.strictObject({ subject: z.string(), files: treeSchema })),
});
export type State = z.infer<typeof stateSchema>;

export const START = {
  branch: "records",
  merging: false,
  busy: false,
  hook: null,
  pausing: false,
  last: "",
  index: {},
  commits: [],
} as const;

const stateAt = (folder: string): string => join(folder, "state.json");

/** Made when the commit waits, and the test's answer. */
export const pausedAt = (folder: string): string => join(folder, "paused");
export const goOnAt = (folder: string): string => join(folder, "go-on");

export const readState = (folder: string): State =>
  stateSchema.parse(JSON.parse(readFileSync(stateAt(folder), "utf8")));

/** Written beside and renamed, so a test never reads half of it. */
export const writeState = (folder: string, state: State): void => {
  writeFileSync(`${stateAt(folder)}.new`, JSON.stringify(state));
  renameSync(`${stateAt(folder)}.new`, stateAt(folder));
};

/** What was last committed; nothing before the first. */
export const headOf = (state: State): Tree => state.commits.at(-1)?.files ?? {};

/** Names in byte order, as git lists them. */
export const byBytes = (names: Iterable<string>): readonly string[] =>
  [...names].toSorted((one, other) => Buffer.compare(Buffer.from(one), Buffer.from(other)));

export const hashOf = (text: string): string => createHash("sha1").update(text).digest("hex");

/** A tree's own name: the same for the same files, whatever order they went in. */
export const treeOf = (tree: Tree): string =>
  hashOf(
    byBytes(Object.keys(tree))
      .map((name) => `${hashOf(tree[name] ?? "")} ${name}\0`)
      .join(""),
  );

/** A file's text under `top`, or null where there's none. */
export const textAt = (top: string, name: string): string | null => {
  const path = join(top, name);
  return existsSync(path) ? readFileSync(path, "utf8") : null;
};

/** The names whose text isn't the same in the two. */
export const differing = (one: Tree, other: Tree): readonly string[] =>
  byBytes(new Set([...Object.keys(one), ...Object.keys(other)])).filter(
    (name) => one[name] !== other[name],
  );
