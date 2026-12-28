import type { Timestamp } from "dalbo-facts";
import {
  type BuildName,
  BUILDS_KEPT,
  type BuildsToRemove,
  buildNameSchema,
  type GoneBack,
  type InUse,
  type NameOf,
  type PutInUse,
  REMOVED_AFTER_MS,
} from "#src/workspace/shipped/builtHere.contract.ts";

/** Which builds are kept in `dist/`, which is in use, and which go (slice-045d, Design 1). The rules alone: `bin/building/` does what they say. */

/** How much of its commit a build's name has. */
const COMMIT_SHOWN = 12;

export const nameOf: NameOf = ({ commit, builtAt }) => {
  const begun = builtAt.replaceAll(/[-:.]/gu, "");
  return buildNameSchema.parse(`${commit.slice(0, COMMIT_SHOWN)}-${begun}`);
};

const commitIn = (name: BuildName) => name.slice(0, COMMIT_SHOWN);

/** When a build was begun, by its name. */
const begunAt = (name: BuildName): Date => {
  const written = name.slice(COMMIT_SHOWN + 1);
  const [day, time] = [written.slice(0, 8), written.slice(9)];
  const date = [day.slice(0, 4), day.slice(4, 6), day.slice(6)].join("-");
  const clock = [time.slice(0, 2), time.slice(2, 4), time.slice(4, 6)].join(":");
  return new Date(`${date}T${clock}.${time.slice(6)}`);
};

/** Those taken off the list, each with when, after those that were already. */
const leftWith = (
  before: InUse["left"],
  names: readonly BuildName[],
  at: Timestamp,
): InUse["left"] => [...before, ...names.map((name) => ({ name, at }))];

export const putInUse: PutInUse = (before, name, at) => {
  const was = before ?? { builds: [], left: [] };
  const others = was.builds.filter((each) => commitIn(each) !== commitIn(name));
  const stay = others.slice(-(BUILDS_KEPT - 1));
  const off = was.builds.filter((each) => !stay.includes(each));
  return { builds: [...stay, name], left: leftWith(was.left, off, at) };
};

export const goneBack: GoneBack = ({ builds, left }, runs, at) => {
  const before = builds.slice(0, -1);
  const last = before.findLastIndex((name) => runs.has(name));
  if (last === -1) return null;
  const off = builds.slice(last + 1);
  return { builds: builds.slice(0, last + 1), left: leftWith(left, off, at) };
};

/** Whether it's been long enough since `then`, a build's start or when it was taken off the list. */
const longSince = (then: Date, at: Timestamp): boolean =>
  new Date(at).getTime() - then.getTime() >= REMOVED_AFTER_MS;

export const buildsToRemove: BuildsToRemove = (folders, { builds, left }, at) =>
  folders.filter(
    (name) =>
      !builds.includes(name) &&
      longSince(begunAt(name), at) &&
      left.every((one) => one.name !== name || longSince(new Date(one.at), at)),
  );

/** The list with those in `left` whose folder is gone dropped. */
export const withoutGone = (now: InUse, folders: readonly BuildName[]): InUse => ({
  ...now,
  left: now.left.filter(({ name }) => folders.includes(name)),
});
