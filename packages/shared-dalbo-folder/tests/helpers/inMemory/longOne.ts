import { suiteStarted } from "#src/open/suiteStarting.ts";
import type { SharedFolderNeeds, Wait } from "#src/sharedDalboFolder.contract.ts";
import type { Suite } from "#src/sharedRecord.contract.ts";
import { asking, ME, suitesOf } from "#tests/helpers/asking.ts";
import { type MachineInMemory, processOn } from "#tests/helpers/machineInMemory.ts";

/** The whole scenarios as they ask on this computer (slice-031h4): 13 wanted, 4 at the least, 18 minutes' patience; and what its row says of it. */

export const LONG = asking({ patienceMs: 1_096_200 });

/** Its row's least from a second on, till it's another. */
interface LeastFrom {
  readonly from: Wait;
  readonly least: Suite["least"];
}
interface Waited {
  /** What it had, and when. */
  readonly had: Suite["least"];
  readonly at: Wait;
  readonly leasts: readonly LeastFrom[];
  readonly suite: Suite;
}

/** It asks, on `own` where that's given, and its row is read at the end of each second it waits. */
export const longOneWaits = (
  machine: MachineInMemory,
  own: Partial<SharedFolderNeeds> = {},
): Waited => {
  const needs = { ...processOn(machine, ME), ...own };
  const leasts: LeastFrom[] = [];
  const pause: SharedFolderNeeds["pause"] = (wait) => {
    const mine = suitesOf(needs.record.running()).find(({ pid }) => pid === ME);
    for (const { least } of mine === undefined ? [] : [mine]) {
      if (leasts.at(-1)?.least !== least) leasts.push({ from: machine.life.seconds(), least });
    }
    machine.seconds.pause(wait, ME);
  };
  const { workers, suite } = suiteStarted({ ...needs, pause }, LONG);
  return { had: workers.length, at: machine.life.seconds(), leasts, suite };
};
