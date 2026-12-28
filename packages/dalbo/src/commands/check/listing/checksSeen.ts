import type { CheckLogged } from "#src/commands/check/dalboCheck.contract.ts";
import type { RunListed } from "#src/commands/check/runsListed.contract.ts";

/** A run's checks, and which run really ran one that came from the cache (slice-003a4, Design 13). */

export interface CheckSeen extends Pick<CheckLogged, "stage" | "result"> {
  /** The last run before it that ran this check over the same files, where it was taken from the cache and the log has one. */
  readonly ranBy: RunListed["run"] | null;
}

/** The check, where, and over which files: null for one with no mark, since nothing says what it read. */
const markOf = ({ check, place, filesRead }: CheckLogged["result"]) =>
  filesRead === null ? null : JSON.stringify([check, place, filesRead]);

export const checksSeen = (
  lines: readonly CheckLogged[],
  run: RunListed["run"],
): readonly CheckSeen[] => {
  const ran = new Map<ReturnType<typeof markOf>, CheckLogged["run"]>();
  return lines.flatMap((line) => {
    const { stage, result } = line;
    const mark = markOf(result);
    if (mark !== null && !result.fromCache && result.how === "passed") ran.set(mark, line.run);
    if (line.run !== run) return [];
    const ranBy = result.fromCache ? (ran.get(mark) ?? null) : null;
    return [{ stage, result, ranBy }];
  });
};
