import { type ShownWords, shownWords } from "dalbo-brands";
import { wordOf } from "#src/catalog/ids.ts";
import type { Build } from "#src/workspace/shipped/build.contract.ts";
import type { NotUsed, Tried } from "#src/workspace/shipped/builtHere.contract.ts";

/** Whether a build runs, by what came of each thing tried of it (slice-045d, Design 2). */

type DidntRun = Extract<NotUsed, { readonly because: "didnt-run" }>;
type NotLanded = Extract<NotUsed, { readonly because: "not-landed" }>;

/** What came of one: its exit, null where it was ended, and what it printed on each output. */
export interface TrialEnded {
  readonly ended: DidntRun["ended"];
  readonly stdout: ShownWords;
  readonly stderr: ShownWords;
}

/** Whether it names this build, where it's asked which it is: null for one whose `build.json` can't be read, which names none. */
const namesIt = ({ args }: Tried, stdout: ShownWords, build: Build | null): boolean =>
  args[0] !== wordOf("version") ||
  (build !== null && stdout.includes(build.commit) && stdout.includes(build.content));

/** Null where it went right; else why the build isn't used. */
export const trialJudged = (
  tried: Tried,
  { ended, stdout, stderr }: TrialEnded,
  build: Build | null,
): DidntRun | null =>
  ended === tried.ends && namesIt(tried, stdout, build)
    ? null
    : { because: "didnt-run", tried, ended, said: shownWords(`${stdout}${stderr}`.trim()) };

/** In the main checkout only what landed is used (Design 3); in a worktree any build is. Null where it may be. */
export const landedEnough = (
  where: "main checkout" | "worktree",
  from: Build["from"],
): NotLanded | null =>
  where === "worktree" || from === "landed" ? null : { because: "not-landed", from };
