import { Given } from "quickpickle";
import { MAINTAINER, type Scenario } from "../../../helpers/featureWorld.ts";

/** slice-020's one step (the contract, "The steps"): `slice link` run for the slice, by who signs the scenario's writes. */

Given(
  /^(slice-[\w.]+) waits for (slice-[\w.]+|[\w-]+\/\d+)$/u,
  async (world: Scenario, slice: string, on: string) => {
    await world.setUp(`pnpm dalbo slice link ${slice} --blockedby ${on} --author ${MAINTAINER}`);
  },
);
