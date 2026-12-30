import { parityOver } from "#src/adapters/opening/parity.ts";
import type { Fake } from "#tests/helpers/fakeContext.ts";

/** The stores with one of their ports changed, put together again so that what's asked of them all meets the change. */
export const factsWith = (
  facts: Parameters<typeof parityOver>[0],
  changed: Partial<Parameters<typeof parityOver>[0]>,
): Fake["ctx"]["facts"] => parityOver({ ...facts, ...changed });
