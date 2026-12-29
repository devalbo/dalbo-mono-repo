import { type ShownWords, shownWords } from "dalbo-brands";
import { MACHINE_FOLDER } from "#src/machine.contract.ts";
import { RECORD_FORMAT, SHARED_RECORD } from "#src/sharedRecord.contract.ts";
import type {
  KeptAside,
  ResetEnded,
  StillRunning,
  UsualTimes,
  WasWrong,
} from "./reset.contract.ts";

/** What `pnpm workers:reset` says, a line each (slice-031h6). */

const asideAt = (aside: KeptAside) => `~/${MACHINE_FOLDER}/${aside}`;

const wasLine = (was: WasWrong) => {
  switch (was.is) {
    case "nothing-found":
      return `nothing wrong was found in ${SHARED_RECORD}, and it's made again all the same`;
    case "not-readable":
      return was.said;
    case "not-sqlite":
      return `${SHARED_RECORD} isn't whole: ${was.said}`;
  }
};

const TIMES: Readonly<Record<UsualTimes, ShownWords>> = {
  copied: shownWords("how long suites usually take is copied from the old one"),
  "none-there": shownWords("the old one had nothing of how long suites usually take"),
  "not-readable": shownWords("how long suites usually take couldn't be read, so it's learnt again"),
  "not-known-here": shownWords(
    "how long suites usually take isn't known to this dalbo, so it's learnt again",
  ),
};

const lasted = (seconds: NonNullable<StillRunning["quietForSeconds"]>) => {
  const [many, unit] = seconds < 120 ? [seconds, "second"] : [Math.floor(seconds / 60), "minute"];
  return `${many} ${unit}${many === 1 ? "" : "s"}`;
};

/** What to do of one that's running. A clanker is never told to end another's process: a person is asked. */
const toDo = ({ pid, quietForSeconds, stuck, who }: StillRunning) => {
  const ask = `ask devalbo to end it: kill -9 ${pid}`;
  if (quietForSeconds === null) return `whether it's running can't be told: ${ask}`;
  // Its file's own time stands still while the computer sleeps, so a suite that's well looks stuck just after.
  if (stuck === true)
    return `nothing for ${lasted(quietForSeconds)}: if this computer has just been asleep, run this again in a minute; if not, ${ask}`;
  return `last sign of life ${lasted(quietForSeconds)} ago: wait for it, or have ${who ?? "whoever started it"} end it`;
};

const runningLines = (running: readonly StillRunning[]) => {
  const named = running.map((each) => ({ each, what: each.what ?? "not known whose" }));
  const wide = Math.max(...named.map(({ what }) => what.length));
  const numbers = Math.max(...running.map(({ pid }) => String(pid).length));
  return named.map(
    ({ each, what }) =>
      `  process ${String(each.pid).padEnd(numbers)}  ${what.padEnd(wide)}  ${toDo(each)}`,
  );
};

const linesOf = (ended: ResetEnded): readonly ReturnType<typeof wasLine>[] => {
  switch (ended.is) {
    case "put-right":
      return [
        wasLine(ended.was),
        `put right, at format ${ended.format}. The old one is in ${asideAt(ended.aside)}`,
        TIMES[ended.usualTimes],
      ];
    case "refused":
      return ["not while these are running", ...runningLines(ended.running)];
    case "needs-newer":
      return [
        `${SHARED_RECORD} needs a dalbo that knows format ${ended.format}, and this one knows ${RECORD_FORMAT}: merge main here, and run it again. Nothing was changed`,
      ];
    case "record-busy":
      return [
        ended.aside === null
          ? `another process has had ${SHARED_RECORD} for as long as this waits. Nothing was changed: run it again`
          : `${SHARED_RECORD} is empty now, and another process holds it still, so no suite starts till this is run again, once that one has ended. What it held is in ${asideAt(ended.aside)}`,
      ];
    case "another-did":
      return ["another reset has just put it right, so this one did nothing"];
  }
};

/** Each line as it's printed: those that say more of the one before have no name. */
export const resetLines = (ended: ResetEnded): readonly ShownWords[] =>
  linesOf(ended).map((line) => shownWords(line.startsWith("  ") ? line : `workers:reset: ${line}`));
