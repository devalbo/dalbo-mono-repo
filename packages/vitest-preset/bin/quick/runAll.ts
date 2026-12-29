import { appendFileSync } from "node:fs";
import { loadavg } from "node:os";
import { join } from "node:path";
import { secondsSchema } from "#src/quick/quick.contract.ts";
import { quickRunKeptSchema } from "#src/quick/runs.ts";
import type { StepRun } from "#src/runs/steps.ts";
import { type askedOf, lookedAt } from "./looked.ts";
import { ranOf, saidOf } from "./ranOf.ts";
import { begin, NUMBERS, say } from "./runs.ts";
import type { quickTelling } from "./telling.ts";

/** A quick run that has something to run: looked at, run, said and kept (slice-031g). */

interface ToRun {
  readonly base: Parameters<typeof lookedAt>[0];
  readonly asked: ReturnType<typeof askedOf>;
  readonly files: Parameters<typeof lookedAt>[2];
  readonly runs: StepRun["runs"];
  readonly started: ReturnType<typeof Date.now>;
}
type Exit = ReturnType<typeof saidOf>["exit"];
interface Came extends Pick<ReturnType<typeof saidOf>, "sums"> {
  readonly packages: Awaited<ReturnType<typeof lookedAt>>["changed"];
  readonly byMoon: Awaited<ReturnType<typeof ranOf>>["byMoon"];
  readonly took: ReturnType<typeof secondsSchema.parse>;
  readonly right: ReturnType<typeof Boolean>;
}

const keep = (
  { started }: Pick<ToRun, "started">,
  { packages, byMoon, took, right, sums }: Came,
) => {
  const kept = quickRunKeptSchema.parse({
    at: new Date(started).toISOString(),
    packages,
    right,
    took,
    load: loadavg()[0],
    cached: byMoon.filter(({ how }) => how === "cached").map(({ task }) => task),
    sums,
  });
  appendFileSync(join(NUMBERS, "quick-runs.jsonl"), `${JSON.stringify(kept)}\n`);
};

/** A test that failed, before what couldn't be looked at. A test gone is said and fails nothing (slice-047f, Design 4). */
export const runAll = async (
  toRun: ToRun,
  telling: ReturnType<typeof quickTelling>,
): Promise<Exit> => {
  const { base, asked, files, runs, started } = toRun;
  const looked = await lookedAt(base, asked, files);
  begin();
  telling.began();
  const ran = await ranOf(asked, telling.hasTests ? looked.edited : [], runs);
  telling.ran(ran);
  const took = secondsSchema.parse((Date.now() - started) / 1000);
  const said = saidOf(looked, ran, took);
  for (const line of [...said.lines, ...looked.tested.lines]) say(line);
  const exit = said.exit === 0 ? looked.tested.exit : said.exit;
  const { byMoon } = ran;
  keep(toRun, { packages: looked.changed, byMoon, took, right: exit === 0, sums: said.sums });
  telling.ended(exit === 0);
  return exit;
};
