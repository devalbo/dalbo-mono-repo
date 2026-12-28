import { kindsOf, moon, ran } from "#bin/check/dailyRan.ts";
import { reportKeptFor, tellingIn, waitedNow } from "#bin/check/telling.ts";
import { DAILY_CHECKS } from "#src/daily/checksOf.ts";
import { handedIn } from "#src/runs/handed.ts";
import { resultsIn } from "#src/runs/results.ts";
import { reviewingOnly } from "#src/runs/steps.ts";
import { stageTeller } from "#src/runs/told.ts";

/**
 * `pnpm daily` (slice-031e): every kind of test, from no cache, more tries than a check's. By `moon exec`, which can go on
 * past a kind that fails, where `moon run` stops at the first. Stress goes last and by itself: beside the other kinds its
 * tries would be slowed past their bounds by them, and its times be no use to compare. Told to stop, it stops all of moon, begins no
 * more, and still tells which had passed (slice-003a4, Design 13).
 */

const { reviewing, toldIn } = handedIn(process.argv.slice(2));
const ALL = DAILY_CHECKS.filter(({ check }) => reviewingOnly([check], reviewing).length > 0);
const isStress = ({ kind }: (typeof ALL)[number]) => String(kind) === "stress";

const teller = stageTeller(
  tellingIn(toldIn),
  "tests",
  ALL.map(({ check }) => check),
);
teller.began();
const others = await ran(ALL.filter((check) => !isStress(check)));
for (const { report } of others) reportKeptFor(toldIn, "tests", report);
const stress = await ran(ALL.filter((check) => isStress(check)));
for (const { report } of stress) reportKeptFor(toldIn, "stress", report);
const all = [...others, ...stress];
for (const { checks, how } of all) process.stdout.write(`daily: ${kindsOf(checks)}: ${how}\n`);
const right = all.every(({ how }) => how === "passed");
const seen = { stoppedAt: moon.stoppedAt(), waited: waitedNow() };
teller.ended(
  right,
  all.flatMap(({ report }) => resultsIn(report, seen)),
);
process.exitCode = right ? 0 : 1;
