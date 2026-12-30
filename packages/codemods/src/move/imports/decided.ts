import type { RepoPath } from "dalbo-limits";
import type { CodeName } from "#src/codemod.contract.ts";
import type { Among } from "#src/move/among.ts";
import { type ModuleName, moduleNameSchema, type PackageAt } from "#src/move/packages/packageAt.ts";
import type { Text } from "#src/sweeps/code.ts";
import type { Edit } from "#src/sweeps/edits.ts";
import { type Entry, entryFor } from "./entry.ts";
import { type Import, reworded, type Why } from "./given.ts";
import { fromFiles, isIndex } from "./ownIndex.ts";
import { reachedFrom, wayTo, wordsFor } from "./reached.ts";

/** What becomes of one import once everything's moved: how it's written, and what a package must have for it; or why it can't be (slice-064b, Designs 4 to 7). */

/** A package that has to depend on another. */
export interface Need {
  readonly by: PackageAt;
  readonly on: ModuleName;
  readonly ours: boolean;
  /** Whether it's by what the package runs, and not its tests alone. */
  readonly inCode: boolean;
  /** Where the version's taken from. */
  readonly from: PackageAt | undefined;
}
/** Which package it is that's needed. */
type Wanted = Pick<Need, "on" | "ours">;
/** Names that an entry has to give, of a file that's moved. */
export interface Give {
  readonly by: PackageAt;
  readonly entry: Entry;
  readonly file: RepoPath;
  /** Where that file is now. */
  readonly was: RepoPath;
  readonly names: readonly CodeName[];
  readonly inCode: boolean;
}

export interface Decided {
  readonly import: Import;
  /** How it's written now; null where it stays. */
  readonly edit: Edit | null;
  /** Whether it comes to be of its own package's index, and the file that has a name can't be told. */
  readonly ownIndex: boolean;
  readonly needs: readonly Need[];
  readonly gives: readonly Give[];
  /** What it reaches back to; null where it doesn't. */
  readonly reaches: RepoPath | null;
  readonly cant: Why | null;
}

/** The two ends of an import's file: where it is, and where it'll be. */
interface Ends {
  readonly each: Import;
  readonly was: PackageAt | undefined;
  readonly now: PackageAt | undefined;
  readonly at: RepoPath;
  readonly inCode: boolean;
}
/** A file that's imported: where it is, where it'll be, and in which package. */
interface Goal {
  readonly was: RepoPath;
  readonly file: RepoPath;
  readonly home: PackageAt | undefined;
}

/** One in a package. */
type Home = Goal & { readonly home: PackageAt };

const decided = (
  { each }: Pick<Ends, "each">,
  made: Partial<Omit<Decided, "import">>,
): Decided => ({
  import: each,
  edit: null,
  ownIndex: false,
  needs: [],
  gives: [],
  reaches: null,
  cant: null,
  ...made,
});

/** What a package runs: its source, and its programs. */
const isCode = (at: RepoPath, home: PackageAt | undefined): boolean =>
  ["src/", "bin/"].some((folder) => at.startsWith(`${home?.folder ?? ""}/${folder}`));

const isNamed = (home: PackageAt, name: ModuleName) => home.manifest.name === name;

const needOf = ({ now, was, inCode }: Ends, { on, ours }: Wanted): readonly Need[] =>
  now === undefined || isNamed(now, on) ? [] : [{ by: now, on, ours, inCode, from: was }];

/** An import of a package by its name: the words stay, and a file that's gone to another package takes what it needs with it. */
const byName = (ends: Ends, need: Wanted): Decided =>
  decided(ends, { needs: ends.was === ends.now ? [] : needOf(ends, need) });

const oursAs = ({ folder, manifest: { name } }: PackageAt): Wanted => ({
  on: moduleNameSchema.parse(name ?? folder),
  ours: true,
});

/** An import, by its path, of a file that'll be in another package: through an entry of that one. */
const throughEntry = (ends: Ends, { was, file }: Goal, by: PackageAt): Decided => {
  const { entry, isItself, words } = entryFor(by, file);
  const needs = needOf(ends, oursAs(by));
  const edit = reworded(ends.each, words);
  if (isItself) return decided(ends, { edit, needs });
  if (entry === null) return decided(ends, { cant: "in-tests-or-bin" });
  const { taken } = ends.each;
  if (taken.is === "not-names") return decided(ends, { cant: taken.why });
  const names = taken.names.map(({ name }) => name);
  const { inCode } = ends;
  return decided(ends, { edit, needs, gives: [{ by, entry, file, was, names, inCode }] });
};

const rewritten = (ends: Ends, words: Text): Decided =>
  decided(ends, { edit: reworded(ends.each, words) });

/** One between two packages: what's moved is had through an entry, and what stays behind can't be. */
const acrossTo = (ends: Ends, goal: Goal, home: PackageAt): Decided =>
  goal.file === goal.was ? decided(ends, { reaches: goal.was }) : throughEntry(ends, goal, home);

/** An import of a file by its path. */
const byPath = (ends: Ends, goal: Goal): Decided => {
  const { each, at, now } = ends;
  const { was, file, home } = goal;
  if (at === each.file && file === was) return decided(ends, {});
  if (home === undefined) return rewritten(ends, wayTo(at, file));
  return home === now ? rewritten(ends, wordsFor(at, file, home)) : acrossTo(ends, goal, home);
};

/**
 * One that's come to live in the package it's of. A test keeps the package's name for what the index gives, as `boundaries/entry-exported-in-tests` has it, and no index gives a test.
 * What's in the package's own `shared-test/` it takes by the file, as every other file there does (cl-rv1/1127).
 */
const cameHome = (ends: Ends, { home, ...goal }: Home, among: Among): Decided => {
  const { each, at } = ends;
  const isTest = at.startsWith(`${home.folder}/tests/`);
  if (isTest && !goal.file.startsWith(`${home.folder}/shared-test/`)) return decided(ends, {});
  return isIndex(among.sources.get(goal.was))
    ? decided(ends, fromFiles({ each, at, home, index: goal.file }, among))
    : byPath(ends, { ...goal, home });
};

/** An import of one of our packages by its name. One that's left it reaches back. */
const byEntry = (ends: Ends, goal: Goal, among: Among): Decided => {
  const { home } = goal;
  if (ends.was === ends.now || home === undefined) return decided(ends, {});
  if (home === ends.now) return cameHome(ends, { ...goal, home }, among);
  return home === ends.was ? byPath(ends, goal) : byName(ends, oursAs(home));
};

export const decidedOf = (each: Import, among: Among): Decided => {
  const { moved, homeOf } = among;
  const at = moved.get(each.file) ?? each.file;
  const now = homeOf(at);
  const ends: Ends = { each, at, was: homeOf(each.file), now, inCode: isCode(at, now) };
  const goalOf = (was: RepoPath): Goal => {
    const file = moved.get(was) ?? was;
    return { was, file, home: homeOf(file) };
  };
  const reached = reachedFrom(each, among);
  switch (reached.is) {
    case "nodes":
      return decided(ends, {});
    case "package":
      return byName(ends, { on: reached.name, ours: false });
    case "entry":
      return byEntry(ends, goalOf(reached.file), among);
    case "path":
      return byPath(ends, goalOf(reached.file));
  }
};
