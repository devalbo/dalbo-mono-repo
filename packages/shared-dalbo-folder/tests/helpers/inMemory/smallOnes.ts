import { workersSchema } from "dalbo-shared-dalbo-folder";
import { workersFor } from "#src/decide/workersFor.ts";
import type { Wait } from "#src/sharedDalboFolder.contract.ts";
import { type RunAndSuites, type Suite, suiteSchema } from "#src/sharedRecord.contract.ts";
import type { MachineInMemory } from "./machine.ts";
import { runOf, suiteOf } from "#tests/helpers/rows.ts";

/** Small suites that keep coming to a computer in memory while a long one waits there (slice-031h4): the case of 2026-12-28. */

const PID = suiteSchema.shape.pid.parse(900);
const IN_ALL = workersSchema.parse(13);
const FINISHED = suiteSchema.shape.ended.unwrap().parse("finished");
/** How often one comes, and how long it has its workers: longer, so there's always one going or waiting. */
const COMES_EACH: Wait = 30;
const LASTS: Wait = 90;

const smallIn = (running: readonly RunAndSuites[]) =>
  running
    .flatMap(({ suites }) => suites)
    .filter(({ suite }) => suite.pid === PID)
    .toSorted((one, other) => one.suite.asked - other.suite.asked);

/** One more asks: it could use 3, and starts with one. */
const comes = ({ record, life }: MachineInMemory) => {
  const run = runOf({ pid: PID });
  const suite = suiteOf(run, { pid: PID, most: 3, least: 1, asked: record.change() + 1 });
  life.holds(suite.id, PID, true);
  record.apply({ run, suite, ended: [] }, life.now());
};

/** One that waits looks once, by the rule every dalbo has. */
const looks = ({ record, life }: MachineInMemory, suite: Suite) => {
  const running = record.running();
  const queue = running
    .flatMap(({ suites }) => suites.map((each) => each.suite))
    .filter(({ startedAt, asked }) => startedAt === null && asked < suite.asked);
  const got = workersFor(
    suite,
    { running, queue },
    { inAll: IN_ALL, workspace: runOf().workspace },
  );
  if (got === "wait" || got === "never") return;
  const workers = got.map((worker) => ({ worker, suite: suite.id, doing: null, doingSince: null }));
  const started = { ...suite, startedAt: life.now(), had: got.length };
  record.apply({ suite: started, workers, ended: [] }, life.now());
};

const secondsSince = ({ life }: MachineInMemory, { startedAt }: Suite) =>
  (Date.parse(life.now()) - Date.parse(startedAt ?? life.now())) / 1000;

/** Each that's had its time ends. */
const overOnesEnd = (machine: MachineInMemory): void => {
  const { record, life } = machine;
  const over = smallIn(record.running()).filter(
    ({ suite }) => secondsSince(machine, suite) >= LASTS,
  );
  const ids = over.flatMap(({ suite }) => [suite.id, suite.run]);
  record.apply({ ended: ids.map((id) => ({ id, how: FINISHED, exitCode: null })) }, life.now());
};

/** What happens in a second: those over end, one comes each half minute, and those that wait look. */
const secondGoes = (machine: MachineInMemory, second: Wait): void => {
  overOnesEnd(machine);
  if (second % COMES_EACH === 0) comes(machine);
  const waiting = smallIn(machine.record.running()).filter(({ suite }) => suite.startedAt === null);
  for (const { suite } of waiting) looks(machine, suite);
};

/** Small ones, from now till `last`. */
export const smallOnesCome = (machine: MachineInMemory, last: Wait): void => {
  for (const second of Array.from({ length: last }, (_, at) => at + 1)) {
    machine.life.at(second, () => {
      secondGoes(machine, second);
    });
  }
};
