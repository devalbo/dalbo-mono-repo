import type { RepoPath } from "dalbo-limits";
import type { Among, Workspace } from "#src/move/among.ts";
import type { MovingAround, MovingRefused } from "#src/moving.contract.ts";
import { isThere } from "#src/workspace/project.ts";
import { movedBy } from "./moved.ts";

/** What moves, before any import is looked at; or why it can't (slice-064b, Designs 4 and 7). */

/** Each new path that has a file already which isn't itself moving away, or that two would have. */
const clashesIn = ({ moved, root }: Among): readonly RepoPath[] => {
  const byPlace = Map.groupBy(moved.values(), (to) => to);
  return [...byPlace]
    .filter(([to, each]) => each.length > 1 || (!moved.has(to) && isThere(root, to)))
    .map(([to]) => to);
};

const alreadyThere = async (
  among: Among,
  keeps: MovingAround["keeps"],
): Promise<MovingRefused | null> => {
  const files = await Promise.all(
    clashesIn(among).map(async (file) => {
      const inGit = await keeps(file);
      return { file, inGit };
    }),
  );
  return files.length === 0 ? null : { refused: "already-there", files };
};

/** Each that its package's `exports` names, and that would leave the package. */
const entriesLeaving = ({ moved, homeOf }: Among): readonly RepoPath[] =>
  [...moved].flatMap(([from, to]) => {
    const old = homeOf(from);
    const isEntry = [...(old?.entries.values() ?? [])].includes(from);
    return isEntry && old !== homeOf(to) ? [from] : [];
  });

const refusedFor = (among: Among): MovingRefused | null => {
  const { moves, moved, homeOf } = among;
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
