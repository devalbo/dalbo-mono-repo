import { Given } from "quickpickle";
import { expect } from "vitest";
import { sliceIdSchema, agentSchema } from "dalbo-facts";
import { MAINTAINER } from "#tests/helpers/featureWorld.ts";
import { reading, wordsOf } from "#tests/integration/steps/reading.ts";

/**
 * slice-012e's new step sentences (the contract as code; devalbo, 2026-12-21: "stub implementations of gherkin steps …
 * they match on expected data, but throw exceptions because they're not implemented or chained together"): each parses
 * what it captures into the branded type the contract gives it. The meaning is the contract's, the body the
 * verifier's, written in place.
 */

// The slice added with that owner, `slice add --owner`, so the agent is named with no message (STATUS-02). Signed by
// the maintainer, as `slice add` is; the id the step names must be the one dalbo gives, or the scenario stops there.
Given(
  /^slice (\S+) is owned by (\S+)$/u,
  reading(wordsOf([sliceIdSchema, agentSchema]), async (world, id, owner) => {
    const { stdout } = await world.setUp(
      `pnpm dalbo slice add --name "owned by ${owner}" --owner ${owner} --author ${MAINTAINER}`,
    );
    expect(stdout, `the step says the slice added is ${id}`).toMatch(
      new RegExp(`^dalbo: ${id} added `, "u"),
    );
  }),
);
