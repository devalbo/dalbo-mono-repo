import {
  type CheckOpen,
  type CheckPlace,
  type ChecksOf,
  checksOfSchema,
  type ChecksSeen,
  type ContextChecksNow,
} from "./checks.contract.ts";

/** What each check is called in the SLICE column (slice-046f1, Design 4): the slice its branch is of, or else its worktree's folder. */

const SLICE = /^(?<slice>slice-\d{3}[0-9a-z]*)(?:[-.]|$)/u;
/** A suite started by itself says its package's folder: the worktree is what that's in. */
const IN_A_PACKAGE = /\/packages\/[^/]+$/u;

const worktreeOf = ({ folder }: Pick<CheckPlace, "folder">): ChecksOf => {
  const worktree = folder.replace(IN_A_PACKAGE, "");
  return checksOfSchema.parse(worktree.slice(worktree.lastIndexOf("/") + 1));
};

const nameOf = ({ folder, branch }: CheckPlace): ChecksOf => {
  const slice = SLICE.exec(branch ?? "")?.groups?.slice;
  return slice === undefined ? worktreeOf({ folder }) : checksOfSchema.parse(slice);
};

type BranchNow = ContextChecksNow["checksNow"]["branchNow"];

/** Each place's name, git asked for the branch of those that said none, once a folder. */
const namesOf = async (
  places: readonly CheckPlace[],
  branchNow: BranchNow,
): Promise<readonly ChecksOf[]> => {
  const silent = places.filter(({ branch }) => branch === null).map(({ folder }) => folder);
  const asked = await Promise.all(
    [...new Set(silent)].map(async (folder): Promise<CheckPlace> => {
      const branch = await branchNow(folder);
      return { folder, branch };
    }),
  );
  const branches = new Map(asked.map(({ folder, branch }) => [folder, branch]));
  return places.map(({ folder, branch }) =>
    nameOf({ folder, branch: branch ?? branches.get(folder) ?? null }),
  );
};

/** A check, and what it's called. */
export interface CheckNamed extends CheckOpen {
  readonly name: ChecksOf;
}
export const checksNamed = async (
  checks: readonly CheckOpen[],
  branchNow: BranchNow,
): Promise<readonly CheckNamed[]> => {
  const names = await namesOf(checks, branchNow);
  return checks.flatMap((check, at) => names.slice(at, at + 1).map((name) => ({ ...check, name })));
};

/**
 * Whether a check is one of those typed: by what the column calls it, or by its folder, though the column has its slice. A folder typed whose check
 * is there under its slice is never taken for one with none.
 */
export const isTyped = (typed: readonly ChecksOf[], { name, folder }: CheckNamed): boolean =>
  typed.includes(name) || typed.includes(worktreeOf({ folder }));

/** The first name typed that no check here was ever called; null where each was. Git is asked of places long ended only where the record alone has no such name. */
export const neverRun = async (
  typed: readonly ChecksOf[],
  { everIn }: Pick<ChecksSeen, "everIn">,
  branchNow: BranchNow,
): Promise<ChecksOf | null> => {
  const known = new Set(everIn.flatMap((place) => [nameOf(place), worktreeOf(place)]));
  if (typed.every((name) => known.has(name))) return null;
  const byGit = await namesOf(everIn, branchNow);
  const all = new Set([...known, ...byGit]);
  return typed.find((name) => !all.has(name)) ?? null;
};
