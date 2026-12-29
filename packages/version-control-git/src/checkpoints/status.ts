import type { Inferred } from "dalbo-brands";
import { type BranchName, branchNameSchema } from "dalbo-facts";
import {
  type ChangedFile,
  changedFileSchema,
  type CheckpointPath,
  inByteOrder,
  type MayStage,
} from "dalbo-version-control";
import { z } from "zod";
import type { Printed } from "#src/runner.ts";

/**
 * What git says has changed (slice-033b): `status --porcelain=v2 --branch -z --no-renames`, read, and what's under the
 * paths a checkpoint asks for. Pure. Each entry ends in a NUL, so a name is taken as it is, any character in it.
 */

export interface GitStatus {
  /** The one checked out, where one is. */
  readonly branch: BranchName | null;
  readonly staged: readonly ChangedFile[];
  /** Changed in any way: staged, not staged, or new. */
  readonly changed: readonly ChangedFile[];
}

const HEAD = "# branch.head ";
const DETACHED = "(detached)";

/** A change, an unmerged file, a new one, by an entry's first letter; and the fields before its name, a space after each. */
const kindSchema = z.enum(["1", "u", "?"]);
const FIELDS: Readonly<Record<Inferred<typeof kindSchema>, 1 | 8 | 10>> = {
  "1": 8,
  "?": 1,
  u: 10,
};

/** An entry's file, and whether it's staged. */
interface OfEntry {
  readonly name: ChangedFile;
  readonly staged: boolean;
}
/** An unmerged file counts as staged, and a new one never is. None for a header. */
const filesOf = (entry: ReturnType<typeof String.raw>): readonly OfEntry[] => {
  const { data: kind } = kindSchema.safeParse(entry.slice(0, 1));
  if (kind === undefined) return [];
  const name = changedFileSchema.parse(entry.split(" ").slice(FIELDS[kind]).join(" "));
  return [{ name, staged: kind === "u" || (kind === "1" && entry.charAt(2) !== ".") }];
};

export const statusOf = (output: Printed): GitStatus => {
  const entries = output.split("\0");
  const head = entries.find((entry) => entry.startsWith(HEAD))?.slice(HEAD.length);
  const files = entries.flatMap((entry) => filesOf(entry));
  const staged = files.filter((file) => file.staged);
  return {
    branch: head === undefined || head === DETACHED ? null : branchNameSchema.parse(head),
    staged: inByteOrder(staged.map(({ name }) => name)),
    changed: inByteOrder(files.map(({ name }) => name)),
  };
};

/** A name and each folder above it, from the top: `a/b/c`, `a/b`, `a`. */
const withFolders = (name: ChangedFile) =>
  name.split("/").map((_part, at, parts) => parts.slice(0, parts.length - at).join("/"));

/** Those of `paths` with a change: a file, or a folder with one in it. Each once, in byte order. */
export const changedAmong = (
  changed: readonly ChangedFile[],
  paths: readonly CheckpointPath[],
): readonly CheckpointPath[] => {
  const there: ReadonlySet<ReturnType<typeof String.raw>> = new Set(
    changed.flatMap((name) => withFolders(name)),
  );
  return inByteOrder(paths.filter((path) => there.has(path)));
};

/** Those of `changed` under one of `paths` that `may` allows: by a set, since a checkpoint asks for every page. */
export const pickedOf = (
  changed: readonly ChangedFile[],
  paths: readonly CheckpointPath[],
  may: MayStage,
): readonly ChangedFile[] => {
  const asked: ReadonlySet<ReturnType<typeof String.raw>> = new Set(paths);
  return changed.filter((name) => withFolders(name).some((part) => asked.has(part)) && may(name));
};
