import { posix } from "node:path";
import type { RepoPath } from "dalbo-limits";
import type { Among, Workspace } from "#src/move/among.ts";
import type { Move, MovingAround, MovingRefused } from "#src/moving.contract.ts";
import { askedWrongly } from "#src/run/askedWrongly.ts";
import { cantAsk } from "#src/run/cantAsk.ts";
import { isThere, isUnder } from "#src/workspace/project.ts";
import { movedBy } from "./moved.ts";

/** What moves, before any import is looked at; or why it can't (slice-064b, Designs 4 and 7). */

/** Each new path that has a file already which isn't itself moving away, or that two would have. */
const clashesIn = ({ moved, root }: Among): readonly RepoPath[] => {
  const byPlace = Map.groupBy(moved.values(), (to) => to);
  return [...byPlace]
    .filter(([to, each]) => each.length > 1 || (!moved.has(to) && isThere(root, to)))
    .map(([to]) => to);
};

type InTheWay = Extract<MovingRefused, { readonly refused: "already-there" }>["files"][number];
const alreadyThere = async (
  among: Among,
  keeps: MovingAround["keeps"],
): Promise<MovingRefused | null> => {
  const files: InTheWay[] = [];
  for (const file of clashesIn(among)) {
    const kept = await keeps(file);
    if (kept.is === "failed") return cantAsk(kept);
    files.push({ file, inGit: kept.answer });
  }
  return files.length === 0 ? null : { refused: "already-there", files };
};

/** Each that its package's `exports` names, and that would leave the package. */
const entriesLeaving = ({ moved, homeOf }: Among): readonly RepoPath[] =>
  [...moved].flatMap(([from, to]) => {
    const old = homeOf(from);
    const isEntry = old?.exported.includes(from) === true;
    return isEntry && old !== homeOf(to) ? [from] : [];
  });

/** One that can't be done as it's typed, though nothing's in its way but itself (cl-vk7/987): why, or null. */
const typedWrongly = ({ from, to }: Move, files: Among["files"]): MovingRefused | null => {
  if (from.toLowerCase() === to.toLowerCase())
    return askedWrongly(
      `${from} and ${to} differ only by a letter's case, and on some computers that's one file: use git mv`,
    );
  const intoFolder = files.includes(from) && files.some((file) => file !== to && isUnder(file, to));
  return intoFolder
    ? askedWrongly(
        `${to} is a folder: give the file's whole new path, as ${to}/${posix.basename(from)}`,
      )
    : null;
};

const refusedFor = (among: Among): MovingRefused | null => {
  const { moves, moved, homeOf, files: there } = among;
  const wrongly = moves.map((move) => typedWrongly(move, there)).find((each) => each !== null);
  if (wrongly !== undefined) return wrongly;
  const none = moves.find((move) => movedBy([move], [...moved.keys()]).size === 0);
  if (none !== undefined) return { refused: "no-source", under: none.from };
  const outside = [...moved.values()].find((to) => homeOf(to) === undefined);
  if (outside !== undefined) return { refused: "no-such-package", to: outside };
  const files = entriesLeaving(among);
  return files.length === 0 ? null : { refused: "is-an-entry", files };
};

export type Planned =
  | { readonly is: "planned"; readonly among: Among }
  | { readonly is: "refused"; readonly refusal: MovingRefused };

export const plannedFor = async (
  workspace: Workspace,
  moves: Among["moves"],
  keeps: MovingAround["keeps"],
): Promise<Planned> => {
  const among = { ...workspace, moves, moved: movedBy(moves, workspace.files) };
  const early = refusedFor(among);
  if (early !== null) return { is: "refused", refusal: early };
  const refusal = await alreadyThere(among, keeps);
  return refusal === null ? { is: "planned", among } : { is: "refused", refusal };
};
