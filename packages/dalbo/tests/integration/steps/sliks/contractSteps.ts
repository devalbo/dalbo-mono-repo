import { Given } from "quickpickle";
import type { Scenario } from "../../../helpers/featureWorld.ts";

/**
 * slice-012e's new step sentences, registered with their meaning and no body (the contract as code; devalbo,
 * 2026-12-21). The meaning is the contract's, the body the verifier's: each throws till it's written, so a scenario
 * using it fails, never passes empty.
 */

// The slice added with that owner, `slice add --owner`, so the agent is named with no message (STATUS-02).
Given(/^slice (\S+) is owned by (\S+)$/u, (_world: Scenario, slice: string, agent: string) => {
  throw new Error(
    `not written yet: slice ${slice} owned by ${agent}, the verifier's (slice-012e's contract)`,
  );
});
