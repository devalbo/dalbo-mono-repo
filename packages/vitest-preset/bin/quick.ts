import { parseArgs } from "node:util";
import { type ShownWords, shownWords } from "dalbo-brands";
import { changedSince } from "#bin/quick/changedSince.ts";
import { askedOf } from "#bin/quick/looked.ts";
import { runAll } from "#bin/quick/runAll.ts";
import { say } from "#bin/quick/runs.ts";
import { quickTelling } from "#bin/quick/telling.ts";
import { branchSchema } from "#src/quick/quick.contract.ts";
import { type Handed, handedIn } from "#src/runs/handed.ts";
import { type StepRun, stepRunOf } from "#src/runs/steps.ts";

/**
 * `pnpm quick` (slice-031g): what a change is likeliest to break, between steps. Every static check, the unit tests of what
 * changed and of what uses a changed contract, each command's ordinary scenario, and the tests that were edited. moon's
 * graph and cache decide what's run; this asks git what changed, reads what came back, and says it. It never writes git.
 */

const started = Date.now();
/** What it exits with where it ran nothing, having nothing to go by. */
const NOT_STARTED = 2;
const notStarted = (why: ShownWords): typeof NOT_STARTED => {
  say(shownWords(`quick: ${why}`));
  return NOT_STARTED;
};

const quick = async ({ rest, toldIn }: Handed, run: StepRun) => {
  const { values, positionals } = parseArgs({
    options: { base: { type: "string", default: "main" } },
    allowPositionals: true,
    args: [...rest],
  });
  const telling = quickTelling(toldIn, run);
  const asked = askedOf(positionals);
  const base = branchSchema.parse(values.base);
  const changed = await changedSince(base);
  if (changed.is === "failed") return notStarted(changed.said);
  if (changed.answer === null)
    return notStarted(
      shownWords(`${base} is no branch here: --base takes a branch's name, as main`),
    );
  const { from, files } = changed.answer;
  if (files.length > 0 || asked.length > 0)
    return runAll({ base, asked, files, runs: run.runs, started }, telling);
  telling.unchanged(from);
  // Whoever listens says it, with the run it stands on.
  if (toldIn === null) say(shownWords(`quick: nothing has changed since ${values.base}`));
  return 0;
};

const handed = handedIn(process.argv.slice(2));
const { reviewing } = handed;
const run = stepRunOf({ before: "next-edit", reviewing, cached: false, stopsAtFirst: false });
if (run.is === "refused") {
  say(run.why);
  process.exitCode = NOT_STARTED;
} else {
  const exit = await quick(handed, run);
  process.exitCode = exit;
}
