import { agentSchema, KINDS } from "dalbo-facts";
import type { Kinds } from "dalbo-facts";
import { rawRowOf } from "dalbo-facts/shared-test";
import type { z } from "zod";
import type { Ran } from "#src/sliks/queries/since.ts";

type Typed = z.input<Kinds["commandRan"]>;

/** A run of `commandName` that `by` made and that ended well, typed as `commandTyped`, as the store keeps it. */
export const keptRun = (
  by: z.input<typeof agentSchema>,
  commandName: Typed["commandName"],
  commandTyped: Typed["commandTyped"],
): Ran => ({
  author: agentSchema.parse(by),
  ran: KINDS.commandRan.parse(
    rawRowOf("commandRan", {
      commandName,
      commandTyped,
      commandOutcome: "done",
      startedAt: "2026-12-21T00:00:00.000Z",
    }),
  ),
});
