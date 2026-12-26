import type { SharedDalboFolderWithUsualTimes } from "#src/heaviest.contract.ts";
import type { FolderNeeds } from "#src/open/needs.ts";
import { z } from "zod";
import type { workersSchema } from "#src/machine.contract.ts";
import { openSharedDalboFolder } from "#src/open/openShared.ts";
import {
  checkRunStartingSchema,
  type SuiteProgress,
  suiteStartingSchema,
} from "#src/sharedDalboFolder.contract.ts";
import { type Suite, suiteSchema, takenWorkerSchema } from "#src/sharedRecord.contract.ts";
import { type MachineInMemory, processOn } from "#tests/helpers/machineInMemory.ts";

/** Processes on a computer in memory, each with the one interface, for cl-rp1's cases of slice-031h2 marked M. */

export type Count = z.input<typeof workersSchema>;
/** What a suite asks for, any of it left out. */
export const askedSchema = suiteStartingSchema.partial();
export type Asked = z.input<typeof askedSchema>;

export const asks = (more: Asked = {}) =>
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
    ...more,
  });
/** A run a person has open, to watch files. */
export const OPEN: Asked = { most: 1, least: 1, watching: 1, package: "site" };
export const CHECK = checkRunStartingSchema.parse({
  command: "check",
  purpose: "the cases",
  workspace: "dalbo-mono-repo",
});

/** A process with the interface, `own` given to it in place of the computer's. */
export const opened = (
  machine: MachineInMemory,
  pid: Count,
  own: Partial<FolderNeeds> = {},
): SharedDalboFolderWithUsualTimes =>
  openSharedDalboFolder({ ...processOn(machine, suiteSchema.shape.pid.parse(pid)), ...own });
export const pidOf = (pid: Count): Suite["pid"] => suiteSchema.shape.pid.parse(pid);

const progressSchema = z.strictObject({
  done: suiteSchema.shape.done,
  of: suiteSchema.shape.of,
  files: z.array(takenWorkerSchema.shape.doing.unwrap()),
});
export const progress = (
  done: Count,
  ...files: readonly z.input<typeof progressSchema>["files"][number][]
): SuiteProgress => progressSchema.parse({ done, of: 20, files });

/** Every suite there has been, those that ended among them, the first that asked first. */
export const everSuites = ({ record }: MachineInMemory): readonly Suite[] => [
  ...record.suites.values(),
];
/** Those of a package, which each process here has a name of its own for. */
export const suiteOf = (machine: MachineInMemory, named: Asked["package"]): Suite => {
  const its = everSuites(machine).find((suite) => suite.package === named);
  if (its === undefined) throw new Error(`no suite of ${String(named)}`);
  return its;
};

/** Something done as the clock comes to each of these seconds. */
export const atEach = (
  { life }: MachineInMemory,
  seconds: readonly Count[],
  does: (second: Count) => void,
): void => {
  for (const second of seconds) {
    life.at(second, () => {
      does(second);
    });
  }
};
/** Every so many seconds, from the first to the last. */
export const every = (many: Count, last: Count): readonly Count[] =>
  Array.from({ length: Math.floor(last / many) }, (_, at) => (at + 1) * many);
