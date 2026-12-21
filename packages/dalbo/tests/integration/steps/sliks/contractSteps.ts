import { Given } from "quickpickle";
import { sliceIdSchema } from "../../../../src/facts/kinds/brands.ts";
import { agentSchema } from "../../../../src/facts/sliceSchema.ts";
import type { Scenario } from "../../../helpers/featureWorld.ts";

/**
 * slice-012e's new step sentences as stubs (the contract as code; devalbo, 2026-12-21: "stub implementations of gherkin
 * steps … they match on expected data, but throw exceptions because they're not implemented or chained together"):
 * each matches its words, parses what it captures into the branded type the contract gives it, and throws. The meaning
 * is the contract's, the body the verifier's, written in place.
 */

// The slice added with that owner, `slice add --owner`, so the agent is named with no message (STATUS-02).
Given(/^slice (\S+) is owned by (\S+)$/u, (_world: Scenario, slice: string, agent: string) => {
  const owned = { slice: sliceIdSchema.parse(slice), owner: agentSchema.parse(agent) };
  throw new Error(
    `not implemented: slice ${owned.slice} owned by ${owned.owner}, the verifier's (slice-012e's contract)`,
  );
});
