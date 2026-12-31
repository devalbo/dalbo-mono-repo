import { Given, Then, When } from "quickpickle";
import { triesSchema } from "#tests/stress/judging/daily.contract.ts";
import { eachTry } from "#tests/stress/judging/eachTry.ts";
import { stepFor } from "#tests/stress/judging/tries.ts";
import { heldIn } from "#tests/stress/running/held.ts";
import { afterAKill, rowsBeyond } from "#tests/stress/trying/killedTry.ts";
import { noneFailed } from "./sendsTried.ts";
import { adding, stepped } from "#tests/stress/trying/stepped.ts";
import type { StressCase } from "./stressWorld.ts";

/** STRESS-04's steps: a writer killed before each of its steps, and what's there after (slice-031e). */

/** A try's commands, one after another; each try alone, so several go at a time. */
const AT_ONCE = 2;

Given("a store with a slice in it", (world: StressCase) => world.startFrom([adding("first")]));

When(
  "a dalbo adding a slice is killed partway, before each of its steps in turn",
  async (world: StressCase) => {
    const was = await heldIn(world.from, world.set);
    // Counted first by a run nobody kills, in the same setting: what a whole write is, and its steps.
    const { steps, whole } = await world.inACopy(async ({ folder, run }) => {
      const counted = await stepped(run, null);
      if (counted.ran.exit !== 0) throw new Error(counted.ran.stdout + counted.ran.stderr);
      const there = await heldIn(folder, world.set);
      const each = rowsBeyond(there, was).map(({ rows }) => rows);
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

Then("each time the next command works, or does once its own advice is followed", noneFailed);
Then("a read that finds it in some stores alone says that the next write finishes it", noneFailed);
Then(
  "each time the slice is there whole, or not at all, once the next write has ended",
  noneFailed,
);
