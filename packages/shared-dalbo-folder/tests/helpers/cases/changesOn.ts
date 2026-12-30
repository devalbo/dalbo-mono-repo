import type { SharedFolderNeeds } from "#src/sharedDalboFolder.contract.ts";
import { suiteSchema } from "#src/sharedRecord.contract.ts";
import { having, runOf, upTo } from "#shared-test/rows.ts";

const FINISHED = suiteSchema.shape.ended.unwrap().parse("finished");

export type Before = ReturnType<typeof having> | null;
/** One change of four things: a suite's run, the suite, its 13 workers, and the end of the one before. */
export const changedAfter = (
  { record }: Pick<SharedFolderNeeds, "record">,
  before: Before,
): Before => {
  const another = having(runOf({}), upTo(13), {});
  const [its] = another.suites;
  const ended = [before?.suites[0]?.suite.id ?? [], before?.run.id ?? []].flat();
  record.atOnce(() => ({
    changes: {
      run: another.run,
      ...its,
      ended: ended.map((id) => ({ id, how: FINISHED, exitCode: null })),
    },
    answer: null,
  }));
  return another;
};
