import { agentSchema } from "dalbo-facts";
import { sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import { succeeded } from "#src/commands/result.ts";
import type { CheckedWrite } from "#src/commands/signed/checkedWrites.ts";
import type { Signer, writeSigned } from "#src/commands/signed/signedCommand.ts";
import { path } from "#tests/helpers/fakeContext.ts";

/** Facts signed and written together, whichever way a command writes them (slice-003a1, Design 3; slice-033c, Design 5). */

const ME = agentSchema.parse("clanker-d-albo-1");

const RUN: Parameters<typeof writeSigned>[1] = {
  from: path("/repo/packages/p"),
  args: { author: ME, relay: null },
};

/** Nothing read and nothing refused: `make` alone. */
type Making = CheckedWrite<never, null, null, Signer["root"]>;

const making = (make: Making["make"]): Making => ({
  kinds: [],
  first: () => Promise.resolve(null),
  check: () => Promise.resolve(succeeded(null)),
  make,
});

/** A slice and its update, to be written together. */
const TWO: readonly [ReturnType<typeof sliceAddedFact>, ReturnType<typeof stateSetFact>] = [
  sliceAddedFact({}),
  stateSetFact({}),
];

export { ME, RUN, making, TWO };
