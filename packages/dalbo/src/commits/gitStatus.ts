import type { ToolOutput } from "../adapters/ports.ts";
import { type BranchName, branchNameSchema } from "../facts/kinds/brands.ts";
import {
  type ChangedFile,
  changedFileSchema,
  type CheckpointPath,
  type MayStage,
} from "./checkpoint.contract.ts";

/**
 * What git says has changed (slice-033b): `status --porcelain=v2 --branch -z --no-renames`, read, and what's under the
 * paths a checkpoint asks for. Pure. Each entry ends in a NUL, so a name is taken as it is, any character in it.
 */

export interface GitStatus {
  /** Null when no branch is checked out. */
  readonly branch: BranchName | null;
  readonly staged: readonly ChangedFile[];
  /** Changed in any way: staged, not staged, or new. */
  readonly changed: readonly ChangedFile[];
}

const HEAD = "# branch.head ";
const DETACHED = "(detached)";

/** The fields before the name, a space after each, by an entry's first letter: a change, an unmerged file, a new one. */
const BEFORE_NAME: ReadonlyMap<string, number> = new Map([
  ["1", 8],
  ["u", 10],
  ["?", 1],
]);

/** An entry's file, and whether it's staged: an unmerged one counts as it, and a new one never is. Null for a header. */
const fileOf = (entry: string): { readonly name: ChangedFile; readonly staged: boolean } | null => {
  const kind = entry.slice(0, 1);
  const before = BEFORE_NAME.get(kind);
  if (before === undefined) return null;
  return {
    name: changedFileSchema.parse(entry.split(" ").slice(before).join(" ")),
    staged: kind === "u" || (kind === "1" && entry.charAt(2) !== "."),
  };
};

const encoder = new TextEncoder();

/** A name's bytes in hex, so comparing two compares their bytes. */
const bytesOf = (name: string): string =>
  Array.from(encoder.encode(name), (byte) => byte.toString(16).padStart(2, "0")).join("");

/** Names by the bytes of their UTF-8, as git orders them, each once. */
export const inByteOrder = <T extends string>(names: Iterable<T>): readonly T[] =>
  [...new Set(names)]
    .map((name) => ({ name, bytes: bytesOf(name) }))
    .toSorted((one, other) => (one.bytes < other.bytes ? -1 : 1))
    .map(({ name }) => name);

export const statusOf = (output: ToolOutput): GitStatus => {
  const entries = output.split("\0");
  const head = entries.find((entry) => entry.startsWith(HEAD))?.slice(HEAD.length);
  const files = entries.flatMap((entry) => fileOf(entry) ?? []);
  const sorted = (of: typeof files) => inByteOrder(of.map(({ name }) => name));
  return {
    branch: head === undefined || head === DETACHED ? null : branchNameSchema.parse(head),
    staged: sorted(files.filter(({ staged }) => staged)),
    changed: sorted(files),
  };
};

/** A name and each folder above it, from the top: `a/b/c`, `a/b`, `a`. */
const withFolders = (name: string): readonly string[] =>
  name.split("/").map((_part, at, parts) => parts.slice(0, parts.length - at).join("/"));

/** Those of `paths` with a change: a file, or a folder with one in it. Each once, in byte order. */
export const changedAmong = (
  changed: readonly ChangedFile[],
  paths: readonly CheckpointPath[],
): readonly CheckpointPath[] => {
  const there = new Set(changed.flatMap((name) => withFolders(name)));
  return inByteOrder(paths.filter((path) => there.has(path)));
};

/** Those of `changed` under one of `paths` that `may` allows: by a set, since a checkpoint asks for every page. */
export const pickedOf = (
  changed: readonly ChangedFile[],
  paths: readonly CheckpointPath[],
  may: MayStage,
): readonly ChangedFile[] => {
  const asked = new Set<string>(paths);
  return changed.filter((name) => withFolders(name).some((part) => asked.has(part)) && may(name));
};
