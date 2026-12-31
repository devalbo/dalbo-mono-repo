import type { Inferred } from "dalbo-brands";
import type { RepoPath } from "dalbo-limits";
import type { Answer } from "dalbo-version-control";
import { placeCountSchema, type Saving } from "#src/codemod.contract.ts";
import type { Among } from "#src/move/among.ts";
import type { Changes } from "#src/move/changes.ts";
import { mentionsLeft } from "#src/move/told/mentions.ts";
import { rulesLeft } from "#src/move/told/rules.ts";
import type { Worked } from "#src/move/workedOut.ts";
import type { moveAskedSchema, MovingAround, MovingReport } from "#src/moving.contract.ts";

/** What a move says it did, or would: each file by where it is as the report's read (slice-064b). */

export interface Asked {
  readonly asked: Inferred<typeof moveAskedSchema>;
  readonly saving: Saving;
}
type PlaceOf = (file: RepoPath) => RepoPath;
/** All that's been worked out. */
interface Out {
  readonly among: Among;
  readonly worked: Worked;
  readonly changes: Changes;
}

/** Where a file is once this run's over: where it went, or where it still is where nothing's saved. */
const placedBy =
  ({ saving }: Asked, { moved }: Among): PlaceOf =>
  (file) =>
    saving === "writes" ? (moved.get(file) ?? file) : file;

const changedIn = ({ decided }: Worked, placeOf: PlaceOf): MovingReport["changed"] => {
  const files = decided
    .filter(({ edit }) => edit !== null)
    .map(({ import: { file } }) => placeOf(file));
  return [...Map.groupBy(files, (file) => file)].map(([file, each]) => ({
    file,
    places: placeCountSchema.parse(each.length),
  }));
};

const ofOwnIndex = ({ decided }: Worked): MovingReport["mentions"] =>
  decided
    .filter(({ ownIndex }) => ownIndex)
    .map(({ import: { file, line } }) => ({ file, line, in: "own-index" }));

export const reportFor = async (
  asked: Asked,
  { among, worked, changes }: Out,
  around: MovingAround,
): Promise<Answer<MovingReport>> => {
  const placeOf = placedBy(asked, among);
  const mentions = await mentionsLeft(among, changes, around);
  if (mentions.is === "failed") return mentions;
  const report: MovingReport = {
    ...asked,
    moved: [...among.moved].map(([from, to]) => ({ from, to })),
    changed: changedIn(worked, placeOf),
    packages: changes.packages.map(({ told }) => told),
    rows: changes.lists.flatMap(({ rows }) => rows),
    rules: rulesLeft(among),
    mentions: [...ofOwnIndex(worked), ...mentions.answer].map((each) => ({
      ...each,
      file: placeOf(each.file),
    })),
  };
  return { is: "answered", answer: report };
};
