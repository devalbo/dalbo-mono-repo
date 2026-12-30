import type { RepoPath } from "dalbo-limits";
import type { CodeName } from "#src/codemod.contract.ts";
import type { Among } from "#src/move/among.ts";
import { type ModuleName, moduleNameSchema, type PackageAt } from "#src/move/packages/packageAt.ts";
import type { Text } from "#src/sweeps/code.ts";
import type { Edit } from "#src/sweeps/edits.ts";
import { type Entry, entryFor } from "./entry.ts";
import { type Import, reworded, type Why } from "./given.ts";
import { fileWith, isIndex, parted } from "./ownIndex.ts";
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
  /** Each file it reaches back to. */
  readonly reaches: readonly RepoPath[];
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

const decided = (
  { each }: Pick<Ends, "each">,
  made: Partial<Omit<Decided, "import">>,
): Decided => ({
  import: each,
  edit: null,
  ownIndex: false,
  needs: [],
  gives: [],
  reaches: [],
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
  goal.file === goal.was ? decided(ends, { reaches: [goal.was] }) : throughEntry(ends, goal, home);

/** An import of a file by its path. */
const byPath = (ends: Ends, goal: Goal): Decided => {
  const { each, at, now } = ends;
  const { was, file, home } = goal;
  if (at === each.file && file === was) return decided(ends, {});
  if (home === undefined) return rewritten(ends, wayTo(at, file));
  return home === now ? rewritten(ends, wordsFor(at, file, home)) : acrossTo(ends, goal, home);
};

/** Whether it's of a test, and keeps its package's name: the index gives what it takes, as `boundaries/entry-exported-in-tests` has it, and no index gives a test. What's in `shared-test/` it takes by the file (cl-rv1/1127). */
const keepsName = ({ at }: Ends, { file, home }: Goal): boolean =>
  home !== undefined &&
  at.startsWith(`${home.folder}/tests/`) &&
  !file.startsWith(`${home.folder}/shared-test/`);

/** An import of one of our entries, of names whose own file isn't followed: they can't be told, it takes it whole, or the entry still gives them. */
const ofEntry = (ends: Ends, goal: Goal, { sources }: Among): Decided => {
  const { was, now, at } = ends;
  const { home } = goal;
  if (was === now || home === undefined) return decided(ends, {});
  if (home === was) return byPath(ends, goal);
  if (home !== now) return byName(ends, oursAs(home));
  if (keepsName(ends, goal)) return decided(ends, {});
  return isIndex(goal.was, sources)
    ? { ...rewritten(ends, wordsFor(at, goal.file, home)), ownIndex: true }
    : byPath(ends, goal);
};

/**
 * Whether a name is taken from the file that has it, and no more by way of the entry (cl-vk7/987): where the two come to be in one package, or it's gone from the package whose entry it was.
 * One that stays, in a package the name isn't in, is left: the entry still gives it.
 */
const isFollowed = (ends: Ends, entry: Goal, to: Goal): boolean => {
  const { was, now } = ends;
  if (was === now) return to.home === now && entry.home !== now;
  return entry.home === was || (to.home === now && !(entry.home === now && keepsName(ends, entry)));
};

/** Whether a test asks its package's index for it: any of its package's source, wherever the test was before (cl-rv1/1151). */
const isIndexs = (ends: Ends, { file, home }: Goal): boolean =>
  home !== undefined &&
  ends.at.startsWith(`${home.folder}/tests/`) &&
  file.startsWith(`${home.folder}/src/`);

/** An import, by an entry's name, of names one file has. One of a third package is had through that one's entry, and one in a test through its own package's. */
const ofFile = (ends: Ends, goal: Goal): Decided => {
  const { home } = goal;
  if (home === undefined) return byPath(ends, goal);
  const isNear = home === ends.now || home === ends.was;
  return isNear && !isIndexs(ends, goal) ? byPath(ends, goal) : throughEntry(ends, goal, home);
};

const goalAt = (was: RepoPath, { moved, homeOf }: Among): Goal => {
  const file = moved.get(was) ?? was;
  return { was, file, home: homeOf(file) };
};

/** An import of one of our packages by its name, each name of it by itself. One that's left that package reaches back. */
const byEntry = (ends: Ends, entry: Goal, among: Among): Decided => {
  const { each } = ends;
  const { taken } = each;
  if (taken.is === "not-names" || taken.names.length === 0) return ofEntry(ends, entry, among);
  const followed = (name: CodeName): RepoPath | null => {
    const file = fileWith(name, entry.was, among);
    return file !== null && isFollowed(ends, entry, goalAt(file, among)) ? file : null;
  };
  const parts = [...Map.groupBy(taken.names, ({ name }) => followed(name))].map(([file, names]) => {
    const part: Ends = { ...ends, each: { ...each, taken: { ...taken, names } } };
    const its = file === null ? ofEntry(part, entry, among) : ofFile(part, goalAt(file, among));
    return { ...its, names, of: its.edit?.text ?? JSON.stringify(each.words) };
  });
  return decided(ends, {
    edit: parted(each, taken, parts),
    ownIndex: parts.some(({ ownIndex }) => ownIndex),
    needs: parts.flatMap(({ needs }) => needs),
    gives: parts.flatMap(({ gives }) => gives),
    reaches: parts.flatMap(({ reaches }) => reaches),
    cant: parts.find(({ cant }) => cant !== null)?.cant ?? null,
  });
};

export const decidedOf = (each: Import, among: Among): Decided => {
  const { moved, homeOf } = among;
  const at = moved.get(each.file) ?? each.file;
  const now = homeOf(at);
  const ends: Ends = { each, at, was: homeOf(each.file), now, inCode: isCode(at, now) };
  const reached = reachedFrom(each, among);
  switch (reached.is) {
    case "nodes":
      return decided(ends, {});
    case "package":
      return byName(ends, { on: reached.name, ours: false });
    case "entry":
      return byEntry(ends, goalAt(reached.file, among), among);
    case "path":
      return byPath(ends, goalAt(reached.file, among));
  }
};
