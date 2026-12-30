import { type FilePath, filePathSchema } from "dalbo-facts";
import type { InConflict } from "dalbo-version-control";
import { z } from "zod";
import type { Printed } from "#src/runner.ts";

/** Where a file in conflict was on each side, by what git found moved (slice-051, Design 5; here since slice-066). Pure. */

/** One move, as `--name-status -z` prints it. */
const MOVE = /R\d+\0(?<from>[^\0]+)\0(?<to>[^\0]+)\0/gu;
const moveSchema = z.object({ from: filePathSchema, to: filePathSchema });

/** Where each moved file was, by where a side has it now. */
export type MovedFrom = ReadonlyMap<FilePath, FilePath>;
export const movedFrom = (printed: Printed): MovedFrom =>
  new Map(
    [...printed.matchAll(MOVE)].map(({ groups }) => {
      const { from, to } = moveSchema.parse(groups);
      return [to, from];
    }),
  );

export type Places = Readonly<Record<keyof NonNullable<InConflict["versions"]>, FilePath>>;
/** The path in each version: the side that moved it has it where it is now, and the others where it was. */
export const placesOf = (file: FilePath, ours: MovedFrom, theirs: MovedFrom): Places => {
  const was = ours.get(file) ?? theirs.get(file) ?? file;
  return {
    base: was,
    ours: ours.has(file) ? file : was,
    theirs: theirs.has(file) ? file : was,
  };
};
