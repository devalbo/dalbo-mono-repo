import { merge, object, withDefault } from "@optique/core";
import { agentSchema, commitSchema, runIdSchema } from "dalbo-facts";
import { argumentOf, nameOf, optionOf } from "#src/catalog/parsers.ts";
import { PASSED, settle } from "#src/cli/args.ts";
import { author } from "#src/cli/sliceCli.ts";
import { recorded } from "#src/recording/recorded.ts";
import { WHY } from "#src/recording/why.ts";
import { oneShown } from "./oneShown.ts";
import { readRuns } from "./runsRead.ts";
import { runsShown } from "./runsShown.ts";

/** `dalbo runs` on the command line (slice-003a4, Design 12). */

const RUN = runIdSchema.parse("8QmTq0aXb1cD2eF3gH4iJw");
const COMMIT = commitSchema.parse("93f24a25c5e1b7d0a4f8e6923b1d5c7f0a9e8b64");
const AGENT = agentSchema.parse("cl-vk7");

const runsWords = merge(
  object({
    run: withDefault(argumentOf("runs", "run", runIdSchema, RUN), null),
    commit: withDefault(optionOf("commit", commitSchema, "HASH", COMMIT), null),
    agent: withDefault(optionOf("agent", agentSchema, "AGENT", AGENT), null),
    author,
  }),
  WHY,
);

export const RUNS = recorded(nameOf("runs"), runsWords, async (ctx, asked, cwd) => {
  const { run, commit, agent } = asked;
  const read = await readRuns(ctx, cwd, { run, commit, agent });
  return settle(ctx, read, (seen) => {
    ctx.print(seen.is === "one" ? oneShown(seen) : runsShown(seen));
    return PASSED;
  });
});
