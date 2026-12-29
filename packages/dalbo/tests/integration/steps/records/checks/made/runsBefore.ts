import type { Inferred } from "dalbo-brands";
import {
  agentSchema,
  type Commit,
  machineNameSchema,
  type RunId,
  runIdSchema,
  timestampSchema,
} from "dalbo-facts";
import { z } from "zod";
import {
  beforeSchema,
  type RunLogged,
  runLoggedSchema,
} from "#src/commands/check/dalboCheck.contract.ts";
import type { StartRepo } from "#tests/helpers/git/starts/startRepo.ts";
import type { Many } from "#tests/integration/steps/reading.ts";
import { CHECKS_BY } from "./checksWorld.ts";

/** Runs a scenario's log has from before it (slice-003a4). */

const ENDS = {
  passed: { how: { is: "passed", partial: false }, exited: 0 },
  failed: { how: { is: "failed", stage: "static", failed: ["sizes"] }, exited: 1 },
};
/** A run from before, as a table has it. */
const beforeRowSchema = z.strictObject({
  who: agentSchema,
  before: beforeSchema,
  began: timestampSchema,
  ended: z.enum(["passed", "failed", "no"]),
  computer: machineNameSchema,
});
export const beforeRowsSchema = z.array(beforeRowSchema);
export type BeforeRow = Inferred<typeof beforeRowSchema>;

/** An id as a run's is, 22 letters, by its place in the table. */
const idAt = (at: Many): RunId => runIdSchema.parse(`Run${String(at)}`.padEnd(22, "A"));
const headOf = (repo: StartRepo): Commit => {
  const [main] = repo.state().folders;
  if (main === undefined) throw new Error("the repo has no main checkout");
  return main.head;
};

/** The log's lines of runs from before, each run's beginning and its end, where it has one. */
const linesFor = (commit: Commit, rows: readonly BeforeRow[]): readonly RunLogged[] =>
  rows.flatMap(({ who, before, began, ended, computer }, at) => {
    const begins = {
      is: "began",
      run: idAt(at),
      at: began,
      machineName: computer,
      worktreeName: "dalbo-mono-repo",
      leftOut: [],
      cache: "none",
      filesUncommitted: false,
      runFor: null,
      startedCommand: [...CHECKS_BY, "--before", before],
      typedInFolder: ".",
      loadAtStart: 2.5,
      coreCount: 14,
      who,
      before,
      commit,
    };
    if (ended === "no") return [runLoggedSchema.parse(begins)];
    const ends = { is: "ended", run: idAt(at), at: began, treeMoved: false, ...ENDS[ended] };
    return z.array(runLoggedSchema).parse([begins, ends]);
  });
/** The lines of a table's runs, each on the main checkout's commit. */
export const linesBefore = (repo: StartRepo, rows: readonly BeforeRow[]): readonly RunLogged[] =>
  linesFor(headOf(repo), rows);
/** The end of a run whose beginning isn't there. */
export const endAlone = (): RunLogged =>
  runLoggedSchema.parse({
    is: "ended",
    run: idAt(99),
    at: "2026-12-28T02:14:00.000Z",
    treeMoved: false,
    ...ENDS.passed,
  });
/** Runs a minute apart, all passed, on another computer. */
export const manyRows = (many: Many): readonly BeforeRow[] =>
  beforeRowsSchema.parse(
    Array.from({ length: many }, (_, at) => ({
      who: "cl-vk7",
      before: "review",
      began: new Date(Date.UTC(2026, 11, 27, 9, at)).toISOString(),
      ended: "passed",
      computer: "another-computer",
    })),
  );
