import type { Inferred } from "dalbo-brands";
import { placeCountSchema, type Saving } from "#src/codemod.contract.ts";
import type { Among } from "#src/move/among.ts";
import type { Changes } from "#src/move/changes.ts";
import { mentionsLeft } from "#src/move/told/mentions.ts";
import { rulesLeft } from "#src/move/told/rules.ts";
import type { Worked } from "#src/move/workedOut.ts";
import type { moveAskedSchema, MovingAround, MovingReport } from "#src/moving.contract.ts";

/** What a move says it did, or would: each file by where it is after it (slice-064b). */

export interface Asked {
  readonly asked: Inferred<typeof moveAskedSchema>;
  readonly saving: Saving;
}
/** All that's been worked out. */
interface Out {
  readonly among: Among;
  readonly worked: Worked;
  readonly changes: Changes;
}

const changedIn = ({ decided }: Worked, { moved }: Among): MovingReport["changed"] => {
  const files = decided
    .filter(({ words }) => words !== null)
    .map(({ import: { file } }) => moved.get(file) ?? file);
  return [...Map.groupBy(files, (file) => file)].map(([file, each]) => ({
    file,
    places: placeCountSchema.parse(each.length),
  }));
};

export const reportFor = async (
  asked: Asked,
  { among, worked, changes }: Out,
  around: MovingAround,
): Promise<MovingReport> => {
  const mentions = await mentionsLeft(among, changes, around);
  return {
    ...asked,
    moved: [...among.moved].map(([from, to]) => ({ from, to })),
    changed: changedIn(worked, among),
    packages: changes.packages.map(({ told }) => told),
    rows: changes.lists.flatMap(({ rows }) => rows),
    rules: rulesLeft(among),
    mentions,
  };
};
