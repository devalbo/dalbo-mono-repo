import { type ShownWords, shownWords } from "dalbo-brands";
import { PERCENT_PER_SUITE_UNSET } from "#src/decide/askingNow.contract.ts";
import { mostItCouldHave } from "#src/decide/workersFor.ts";
import {
  MACHINE_SETTINGS_FILE,
  type MachineSettings,
  type Workers,
} from "#src/machine.contract.ts";
import type { SuiteStarting, WorkerLimits } from "#src/sharedDalboFolder.contract.ts";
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

/** The settings as they'd be with one suite's most set to `most`, on one line, to be copied. */
const settingsWith = ({ pool }: MachineSettings, most: Workers) =>
  JSON.stringify({ pool: { ...pool, maxWorkersPerSuite: most } }, null, 1).replaceAll(
    /\n */gu,
    " ",
  );

/** The most one suite may have, and the settings that say so, where somebody typed more. */
export interface TypedOver {
  readonly most: Workers;
  readonly settings: MachineSettings;
}
/** Why a number somebody typed is refused where it's more than one suite may have, and what to write for it (slice-031h4, Design 5). */
export const overTheMostLine = (
  { package: name, tests, least }: Pick<SuiteStarting, "package" | "tests" | "least">,
  inAll: Workers,
  { most, settings }: TypedOver,
): ShownWords => {
  const file = `~/${MACHINE_SETTINGS_FILE}`;
  const why =
    settings.pool.maxWorkersPerSuite === undefined
      ? `${PERCENT_PER_SUITE_UNSET}% of this computer's ${inAll}, as maxWorkersPerSuite isn't set in ${file}`
      : `maxWorkersPerSuite in ${file}`;
  return shownWords(
    `${name}:${tests} was told to have ${least} workers, and one suite may have ${most}: ${why}. To let it, make that file ${settingsWith(settings, least)}, and keep in it whatever was passed over`,
  );
};
