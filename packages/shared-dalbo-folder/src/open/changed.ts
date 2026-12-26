import { tidiedNow } from "#src/decide/tidiedNow.ts";
import type {
  RecordChanges,
  RecordNow,
  SharedFolderNeeds,
  TidiedSuite,
} from "#src/sharedDalboFolder.contract.ts";
import type { Watch } from "./watching.ts";

/** What one change works from, once what's gone is tidied away. */
export interface Tidied extends RecordNow {
  readonly tidied: readonly TidiedSuite[];
}
type Change<Answer> = (now: Tidied) => {
  readonly changes: Partial<RecordChanges>;
  readonly answer: Answer;
};

/** One try at a change: what's gone is ended first, and its workers are free in what `work` is given. */
export const tried = <Answer>(
  { record, life }: SharedFolderNeeds,
  watch: Pick<Watch, "ended" | "said">,
  work: Change<Answer>,
): ReturnType<typeof record.atOnce<Answer>> => {
  const done = record.atOnce(({ running, change }) => {
    const there = new Set(life.living().map(({ id }) => id));
    const { ended, left, tidied } = tidiedNow(running, there, watch.ended);
    const { changes, answer } = work({ running: left, change, tidied });
    return { changes: { ...changes, ended: [...ended, ...(changes.ended ?? [])] }, answer };
  });
  if (done.is === "done") watch.said();
  return done;
};

/** The same, waited for however long another has the record. */
export const changed = <Answer>(
  needs: SharedFolderNeeds,
  watch: Watch,
  work: Change<Answer>,
): Answer => {
  for (;;) {
    const done = tried(needs, watch, work);
    if (done.is === "done") return done.answer;
    watch.look();
  }
};
