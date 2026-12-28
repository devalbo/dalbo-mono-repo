import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { tempFolder } from "dalbo-vitest-preset";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import {
  triesSchema,
  type WriterStep,
  writerStepSchema,
} from "#tests/stress/judging/daily.contract.ts";
import { eachTry } from "#tests/stress/judging/eachTry.ts";
import { heldIn, type HeldRows } from "#tests/stress/running/held.ts";
import {
  afterRunsSchema,
  killedTriedSchema,
  type Ran,
} from "#tests/stress/judging/judged.contract.ts";
import { judgeAfterKill, judgeKilled, judgeWasKilled } from "#tests/stress/judging/judged.ts";
import type { OneTry, RunHere, StressCase } from "./stressWorld.ts";
import { stepFor } from "#tests/stress/judging/tries.ts";

/** STRESS-04's steps: a writer killed before each of its steps, and what's there after (slice-031e). */

const MODULE = pathToFileURL(join(import.meta.dirname, "..", "killing", "killedAtAStep.ts")).href;
/** With an owner, it's two rows, so one left half there can be seen. */
const adding = (name: string): readonly string[] => [
  "slice",
  "add",
  "--name",
  name,
  "--owner",
  "cl-d",
  "--author",
  "cl-b",
];

/** A try's commands, one after another; each try alone, so several go at a time. */
const AT_ONCE = 2;

Given("a store with a slice in it", (world: StressCase) => world.startFrom([adding("first")]));

/** What dalbo adds of its own to any command, kept or not whatever became of the slice. */
const OF_ITS_OWN = new Set(["commandRan", "measured"]);
const rowsBeyond = (held: HeldRows, was: HeldRows) =>
  [...held].map(([store, rows]) => {
    const had = new Set((was.get(store) ?? []).map(({ id }) => id));
    return {
      store,
      rows: rows.filter(({ id, type }) => !had.has(id) && !OF_ITS_OWN.has(type)).length,
    };
  });

/** Adds a slice with its steps counted, and killed before `at` where that's given. */
const stepped = async (
  run: RunHere,
  at: WriterStep | null,
): Promise<{ readonly ran: Ran; readonly steps: readonly WriterStep[] }> => {
  const log = join(tempFolder("dalbo-steps-"), "steps");
  const ran = await run(adding("second"), {
    NODE_OPTIONS: `--import ${MODULE}`,
    TEST_STEPS: log,
    ...(at === null ? {} : { TEST_KILLED_AT: String(at.n) }),
  });
  const lines = readFileSync(log, "utf8").split("\n").filter(Boolean);
  const steps = lines.map((line) => {
    const [n = "", ...does] = line.split(" ");
    return writerStepSchema.parse({ n: Number(n), does: does.join(" ") });
  });
  return { ran, steps };
};

/** The next command, as the one killed left it; and what it advises, where it's refused for the stores differing. */
const goingOn = async (run: RunHere) => {
  const slices = await run(["slices", "--author", "cl-b"]);
  if (!`${slices.stdout}${slices.stderr}`.includes("STORE_PARITY")) return { slices, copied: null };
  const copy = await run(["facts", "copy", "--author", "cl-b"]);
  return { slices, copied: { copy, slices: await run(["slices", "--author", "cl-b"]) } };
};

const afterAKill = async (
  world: StressCase,
  { folder, run }: OneTry,
  { was, whole, at }: { readonly was: HeldRows; readonly whole: number; readonly at: WriterStep },
) => {
  const { ran: killed } = await stepped(run, at);
  const next = await goingOn(run);
  // Read before the write after, whose rows are none of the killed one's.
  const held = rowsBeyond(await heldIn(folder, world.set), was);
  const write = await run(adding("third"));
  const after = judgeAfterKill(afterRunsSchema.parse({ ...next, write }));
  const { slices, copied } = next;
  return {
    ran: [killed, slices, ...(copied === null ? [] : [copied.copy, copied.slices]), write],
    faults: [
      ...judgeWasKilled(killed),
      ...judgeKilled(killedTriedSchema.parse({ after, whole, held })),
    ],
  };
};

When(
  "a dalbo adding a slice is killed partway, before each of its steps in turn",
  async (world: StressCase) => {
    const was = await heldIn(world.from, world.set);
    // Counted first by a run nobody kills, in the same setting: what a whole write is, and its steps.
    const { steps, whole } = await world.inACopy(async ({ folder, run }) => {
      const counted = await stepped(run, null);
      if (counted.ran.exit !== 0) throw new Error(counted.ran.stdout + counted.ran.stderr);
      const each = rowsBeyond(await heldIn(folder, world.set), was).map(({ rows }) => rows);
      return { steps: counted.steps, whole: Math.max(...each) };
    });
    await world.make(AT_ONCE, () =>
      eachTry(
        { tries: triesSchema.parse(steps.length), first: world.firstSeed, atOnce: AT_ONCE },
        (seed) =>
          world.inACopy((one) => afterAKill(world, one, { was, whole, at: stepFor(steps, seed) })),
      ),
    );
  },
);

const noneFailed = (world: StressCase): void => {
  expect(world.said, world.said).toBe("");
};
Then("each time the next command works, or does once its own advice is followed", noneFailed);
Then("each time the slice is there whole, or not at all", noneFailed);
