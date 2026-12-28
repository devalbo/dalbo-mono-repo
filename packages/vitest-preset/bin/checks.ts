import { delimiter, join } from "node:path";
import { z } from "zod";
import { tellingIn } from "#bin/check/telling.ts";
import { runPassingStops } from "#bin/passingStops.ts";
import { runWordSchema } from "#src/runs/checkRun.ts";
import { askedIn, startOf } from "#src/runs/checksAsked.ts";
import { OFFERS } from "#src/runs/steps.ts";

/**
 * The program this repo's checks are run by, named in the root's `package.json` for `dalbo check`, and `pnpm check:direct` by itself (slice-003a4,
 * Designs 1 and 7). `--offers` says what it can be asked for. Else it runs a step's checks, as the root's own commands do and by the same programs,
 * and tells how they go in the file `--told-in` names. Its exit is theirs.
 */

const NOT_STARTED = 2;
/** This worktree's own moon and Vitest before any other: with no pnpm there are none on the PATH, and pnpm run elsewhere puts that worktree's there. */
const OWN_PROGRAMS = join(process.cwd(), "node_modules", ".bin");

const asked = askedIn(z.array(runWordSchema).parse(process.argv.slice(2)));
if (asked.is === "refused") {
  process.stderr.write(`${asked.why}\n`);
  process.exitCode = NOT_STARTED;
} else if (asked.is === "offers") {
  process.stdout.write(`${JSON.stringify(OFFERS)}\n`);
} else {
  const { run, toldIn } = asked;
  // A quick run tells its own beginning and end: only it knows whether there's anything to run.
  const tells = tellingIn(run.command === "quick" ? null : toldIn);
  tells({ is: "begins", runs: run.runs, leavesOut: run.leavesOut, cache: run.cache });
  const exit = await runPassingStops(startOf(asked, import.meta.dirname), {
    ...process.env,
    PATH: [OWN_PROGRAMS, process.env.PATH].join(delimiter),
  });
  tells({ is: "ended", passed: exit === 0 });
  process.exitCode = exit;
}
