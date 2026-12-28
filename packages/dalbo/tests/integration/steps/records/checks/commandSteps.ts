import { filePathSchema } from "dalbo-facts";
import { Given, When } from "quickpickle";
import { commandSchema } from "#tests/helpers/featureWords.ts";
import { commandTextSchema, reading, wordsOf } from "#tests/integration/steps/reading.ts";
import {
  commitWhileItWaits,
  runIn,
  runInBoth,
  runInOther,
  runWhileItWaits,
} from "#tests/integration/steps/records/checks/made/checksRun.ts";

/** The commands of a scenario of `dalbo check` and `dalbo runs` (slice-003a4). `{{main}}` is the main checkout's commit, and `{{the run}}` the last run kept. */

Given(
  "I have run there:",
  reading(wordsOf([commandTextSchema]), (world, command) => runIn(world, command, ".")),
);
Given(
  /^I have run there, in (?<folder>\S+):$/u,
  reading(wordsOf([filePathSchema, commandTextSchema]), (world, folder, command) =>
    runIn(world, command, folder),
  ),
);
When(
  "I run there:",
  reading(wordsOf([commandTextSchema]), (world, command) => runIn(world, command, ".")),
);
When(
  /^I run there, in (?<folder>\S+):$/u,
  reading(wordsOf([filePathSchema, commandTextSchema]), (world, folder, command) =>
    runIn(world, command, folder),
  ),
);
When("I run in the other worktree:", reading(wordsOf([commandTextSchema]), runInOther));
When(
  "I run there, and in the other worktree at once:",
  reading(wordsOf([commandTextSchema]), runInBoth),
);
When(
  /^I run there "(?<checks>.+)", and as it waits:$/u,
  reading(wordsOf([commandSchema, commandTextSchema]), runWhileItWaits),
);
When(
  /^I run there, and commit (?<file>\S+) as it waits:$/u,
  reading(wordsOf([filePathSchema, commandTextSchema]), commitWhileItWaits),
);
