import { suiteStarted } from "#src/open/suiteStarting.ts";
import type { SharedFolderNeeds, Wait } from "#src/sharedDalboFolder.contract.ts";
import type { Suite } from "#src/sharedRecord.contract.ts";
import { asking, ME, suitesOf } from "#tests/helpers/asking.ts";
import { type MachineInMemory, processOn } from "./machine.ts";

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
  /** What everybody else's rows say they need, once it has started. */
  readonly others: readonly Suite["least"][];
}
/** What the rows of everybody else say they need. */
export const leastsOfOthers = ({
  running,
}: Pick<SharedFolderNeeds["record"], "running">): readonly Suite["least"][] =>
  suitesOf(running())
    .filter(({ pid }) => pid !== ME)
    .map(({ least }) => least);

/** The record, busy at each of these seconds, whoever has it. */
export const busyAt = (
  machine: MachineInMemory,
  ...seconds: readonly Wait[]
): Pick<SharedFolderNeeds, "record"> => {
  const { record } = processOn(machine, ME);
  const isBusy = () => seconds.includes(machine.life.seconds());
  return {
    record: { ...record, atOnce: (work) => (isBusy() ? { is: "busy" } : record.atOnce(work)) },
  };
};

/** Everybody else's suites are gone at that second. */
export const othersGoAt = ({ life }: MachineInMemory, second: Wait): void => {
  life.at(second, () => {
    for (const { id } of life.living().filter(({ pid }) => pid !== ME)) life.goes(id);
  });
};

/** It asks, on `own` where that's given, and its row is read at the end of each second it waits. */
export const longOneWaits = (machine: MachineInMemory, own: Partial<SharedFolderNeeds>): Waited => {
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
  const others = leastsOfOthers(needs.record);
  return { had: workers.length, at: machine.life.seconds(), leasts, suite, others };
};
