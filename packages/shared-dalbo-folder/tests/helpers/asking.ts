import { type SuiteStarting, suiteStartingSchema, type Workers } from "dalbo-shared-dalbo-folder";
import type { Living } from "#src/sharedDalboFolder.contract.ts";
import type { RunAndSuites, Suite, SuiteId } from "#src/sharedRecord.contract.ts";
import type { MachineInMemory } from "#tests/helpers/inMemory/machine.ts";
import { having, runOf, upTo } from "#shared-test/rows.ts";

/** A suite asking on a computer in memory, and those there already (slice-031h2). */

export const ME: Living["pid"] = 501;
export const OTHER: Living["pid"] = 77;

export const asking = (given: Partial<SuiteStarting> = {}): SuiteStarting =>
  suiteStartingSchema.parse({
    package: "dalbo",
    tests: "unit",
    run: null,
    workspace: "dalbo-mono-repo",
    workspaceMost: null,
    typed: 0,
    watching: 0,
    usualSeconds: null,
    most: 13,
    least: 4,
    patienceMs: 0,
    ...given,
  });

/** Another's suite there already, by itself, with the first `many` workers, telling of its progress each second. */
export const another = (
  machine: MachineInMemory,
  many: Workers,
  given: Partial<Suite> = {},
): SuiteId => {
  const all = having(runOf({ pid: OTHER }), upTo(many), { pid: OTHER, ...given });
  const [its] = all.suites;
  if (its === undefined) throw new Error("a run with no suite");
  machine.record.apply({ run: all.run, ...its, ended: [] }, machine.life.now());
  machine.life.holds(its.suite.id, OTHER, true);
  return its.suite.id;
};
export const suitesOf = (running: readonly RunAndSuites[]): readonly Suite[] =>
  running.flatMap(({ suites }) => suites.map(({ suite }) => suite));
