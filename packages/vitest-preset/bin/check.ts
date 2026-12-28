import { z } from "zod";
import { moonWordSchema } from "#src/daily/checkList.contract.ts";
import { checkCommandSchema } from "#src/daily/checkWords.contract.ts";
import { tellingIn } from "#bin/check/telling.ts";
import { handedIn } from "#src/runs/handed.ts";
import { moonStartOf } from "#src/runs/moonStart.ts";
import { hasPassed, stagesSaid } from "#src/runs/stages.ts";
import { inStages } from "#bin/check/inStages.ts";

/**
 * `pnpm check` and `pnpm check:all`, as `check.ts check` and `check.ts check:all`, from the repo's root (slice-047a, Design 2): moon runs
 * what the list of the checks says, and what's typed after goes on to it.
 *
 * **In two stages** (slice-047b): all that reads the code, then, where that passed, all that runs it. Each goes on past a failure, but with
 * `--stop-at-first-failure`, and the last lines say how each ended. moon keeps only its last report, so each stage's is copied as it ends.
 */

const NOT_STARTED = 2;
const { rest, reviewing, toldIn } = handedIn(process.argv.slice(2));
const typedSchema = z.tuple([checkCommandSchema.extract(["check", "check:all"])], moonWordSchema);
const [command, ...typed] = typedSchema.parse(rest);
const start = moonStartOf(command, typed, reviewing);
if (start.is === "refused") {
  process.stderr.write(`${start.why}\n`);
  process.exitCode = NOT_STARTED;
} else {
  const ended = await inStages(start, tellingIn(toldIn));
  for (const line of stagesSaid(command, ended)) process.stdout.write(`${line}\n`);
  process.exitCode = hasPassed(ended) ? 0 : 1;
}
