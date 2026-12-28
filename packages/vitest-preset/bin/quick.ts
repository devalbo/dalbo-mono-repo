import { appendFileSync } from "node:fs";
import { loadavg } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { shownWords } from "dalbo-brands";
import { branchSchema, secondsSchema } from "#src/quick/quick.contract.ts";
import { quickRunKeptSchema } from "#src/quick/runs.ts";
import { tellingIn } from "#bin/check/telling.ts";
import { checksOf } from "#src/daily/checksOf.ts";
import { checkCommandSchema } from "#src/daily/checkWords.contract.ts";
import { handedIn } from "#src/runs/handed.ts";
import { reviewingOnly } from "#src/runs/steps.ts";
import { quickTelling } from "#bin/quick/telling.ts";
import { askedOf, lookedAt } from "#bin/quick/looked.ts";
import { ranOf, saidOf } from "#bin/quick/ranOf.ts";
import { begin, NUMBERS, say } from "#bin/quick/runs.ts";

/**
 * `pnpm quick` (slice-031g): what a change is likeliest to break, between steps. Every static check, the unit tests of what
 * changed and of what uses a changed contract, each command's ordinary scenario, and the tests that were edited. moon's
 * graph and cache decide what's run; this asks git what changed, reads what came back, and says it. It never writes git.
 */

const { rest, reviewing, toldIn } = handedIn(process.argv.slice(2));
const { values, positionals } = parseArgs({
  options: { base: { type: "string", default: "main" } },
  allowPositionals: true,
  args: [...rest],
});
const checks = reviewingOnly(checksOf(checkCommandSchema.parse("quick")), reviewing);
const telling = quickTelling(tellingIn(toldIn), checks);
const started = Date.now();
const asked = askedOf(positionals);
const looked = await lookedAt(branchSchema.parse(values.base), asked);

if (looked.files.length === 0 && asked.length === 0) {
  say(shownWords(`quick: nothing has changed since ${values.base}`));
} else {
  begin();
  telling.began();
  const ran = await ranOf(asked, telling.hasTests ? looked.edited : [], checks);
  telling.ended(ran);
  const took = secondsSchema.parse((Date.now() - started) / 1000);
  const { lines, exit, sums } = saidOf(looked, ran, took);
  for (const line of [...lines, ...looked.tested.lines]) say(line);
  // A test that failed, before what couldn't be looked at. A test gone is said and fails nothing (slice-047f, Design 4).
  const ended = exit === 1 ? 1 : Math.max(exit, looked.tested.exit);
  const kept = quickRunKeptSchema.parse({
    at: new Date(started).toISOString(),
    packages: looked.changed,
    right: ended === 0,
    took,
    load: loadavg()[0],
    cached: ran.byMoon.filter(({ how }) => how === "cached").map(({ task }) => task),
    sums,
  });
  appendFileSync(join(NUMBERS, "quick-runs.jsonl"), `${JSON.stringify(kept)}\n`);
  process.exitCode = ended;
}
