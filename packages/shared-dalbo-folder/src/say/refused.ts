import { type ShownWords, shownWords } from "dalbo-brands";
import { mostItCouldHave } from "#src/decide/workersFor.ts";
import type { WorkerLimits } from "#src/sharedDalboFolder.contract.ts";
import type { RunAndSuites, Suite } from "#src/sharedRecord.contract.ts";

/** Why a suite is refused: what it needs, what there is, and whose runs left open have the rest (slice-031h2, Design 2). */

const openIn = (running: readonly RunAndSuites[]) =>
  running
    .filter(({ suites }) => suites.some(({ suite }) => suite.watching === 1))
    .map(
      ({ run }) =>
        `${run.who ?? "somebody"}'s ${run.command} in ${run.folder} (process ${run.pid})`,
    );

export const refusedLine = (
  suite: Suite,
  running: readonly RunAndSuites[],
  limits: WorkerLimits,
): ShownWords => {
  const { package: name, tests, least, workspaceMost } = suite;
  const { inAll, workspace } = limits;
  const most = mostItCouldHave(suite, running, limits);
  const open = openIn(running);
  const its = workspaceMost === null ? "" : `, and ${workspace} has ${workspaceMost} of them`;
  const left = open.length === 0 ? "" : `; left open, till somebody closes it: ${open.join(", ")}`;
  return shownWords(
    `${name}:${tests} needs ${least} workers and could have ${most} at the most: this computer has ${inAll}${its}${left}`,
  );
};
