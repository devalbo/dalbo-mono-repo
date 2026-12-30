import type { RepoPath } from "#src/report.ts";
import type { Import } from "./found.ts";
import {
  type Holds,
  MAY_USE,
  type SubjectsLookedAt,
  type UsedAcross,
  usedAcrossSchema,
} from "./subjects.contract.ts";
import { everyHeld, type Held, heldBy } from "./whose.ts";

/** Which imports go from one part to another that it may not use, and which files are nobody's (slice-049c, Designs 1 to 4). */

/** An import that goes against the rule; none for one that's let by. A file that's nobody's is said by itself. */
const acrossBy = ({ file, line, uses }: Import, held: readonly Held[]): readonly UsedAcross[] => {
  const from = heldBy(file, held)?.subject;
  const to = heldBy(uses, held)?.subject;
  if (from === undefined || to === undefined || from === to || MAY_USE[from].includes(to))
    return [];
  return [usedAcrossSchema.parse({ file, line, uses, from, to })];
};

/** By file, then line: the lint gives its files in no order of its own. */
const inOrder = (one: Import, other: Import) => {
  const byFile = Number(one.file > other.file) - Number(one.file < other.file);
  return byFile === 0 ? one.line - other.line : byFile;
};

/** `gone` has a path that another holds everything of too, as one of HOLDS' that PROGRAMS has. `files` is all of dalbo's source, and `imports` what was found in it. */
export const lookedAt = (
  files: readonly RepoPath[],
  imports: readonly Import[],
  holds: Holds,
): SubjectsLookedAt => {
  const held = everyHeld(holds);
  const holding = new Set(files.map((file) => heldBy(file, held)));
  const across = (isPassedOn: Import["isPassedOn"]): readonly UsedAcross[] =>
    imports
      .filter((one) => one.isPassedOn === isPassedOn)
      .toSorted(inOrder)
      .flatMap((one) => acrossBy(one, held));
  return {
    found: across(false),
    passedOn: across(true),
    nobodys: files.filter((file) => heldBy(file, held) === null),
    gone: held.filter((one) => !holding.has(one)).map(({ path }) => path),
  };
};
