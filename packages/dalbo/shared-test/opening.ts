import { realClock, TEN_SECONDS } from "dalbo-facts";
import { UNNAMED, unparted, UNTOLD } from "dalbo-facts/shared-test";
import { nodeProcesses } from "#src/adapters/node.ts";
import { JUST_BUILT } from "#src/commands/store/judged.ts";
import { NO_VERSION } from "#src/recording/conditions.ts";
import { keepsNoLog } from "#src/recording/trouble/killed/lookedFirst.ts";
import type { FactsTimed } from "#src/recording/usage/lockTimings.contract.ts";

/** What a test gives to open a store as a command does (slice-031b). */

/** Where a store's words go when a test doesn't look at them: nowhere. */
export const SAID_NOTHING = (): void => undefined;

/** What `factsOver` is given in a test, but for what the test says: hears no signal, says nothing, waits as dalbo does. */
export const factsGiven = (but: Partial<FactsTimed>): FactsTimed => ({
  stopper: { once: SAID_NOTHING },
  said: SAID_NOTHING,
  lockWait: TEN_SECONDS,
  clock: realClock,
  lockTimes: UNTOLD,
  naming: UNNAMED,
  part: unparted,
  running: nodeProcesses.running,
  syncWaitMs: null,
  version: () => Promise.resolve(NO_VERSION),
  killedIn: keepsNoLog,
  ...but,
});

/** A store opened under no hold, by a test that has just made it. */
export const UNHELD = { held: null, stillCurrent: JUST_BUILT, met: SAID_NOTHING } as const;
