import type { HowTold, RunLogged, RunShown } from "#src/commands/check/dalboCheck.contract.ts";
import { isCommitsPass, type RunSeen, runsSeenIn } from "./runsIn.ts";

/** What a run that had nothing to run stands on: the pass of the commit its files are the same as (slice-003a4, amendment 1). */

/** The newest run of `commit` that's its pass for the step it was before; null where there's none. */
const passOf = (runs: readonly RunSeen[], commit: RunSeen["listed"]["commit"]): RunSeen | null =>
  runs.find(
    ({ listed }) =>
      listed.commit === commit && listed.before !== null && isCommitsPass(listed, listed.before),
  ) ?? null;

/** What was told, as it's shown: by the log's lines where nothing had changed. */
export const shownBy = (how: HowTold, lines: readonly RunLogged[]): RunShown =>
  how.is === "nothing-changed"
    ? { ...how, standsOn: passOf(runsSeenIn(lines), how.sameAs)?.listed.run ?? null }
    : how;

/** The first line of the run that `how` stands on; null where it stands on none. */
export const stoodOnBy = (
  how: RunShown | null,
  lines: readonly RunLogged[],
): RunSeen["began"] | null =>
  how?.is === "nothing-changed"
    ? (runsSeenIn(lines).find(({ listed }) => listed.run === how.standsOn)?.began ?? null)
    : null;
