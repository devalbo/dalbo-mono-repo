import { type ShownWords, shownWords } from "dalbo-brands";
import { type DurationMs, durationMsSchema } from "dalbo-facts";
import { longestOf } from "#src/recording/trouble/watch/longestOf.ts";
import { inSeconds, troubleSaid } from "./reportLine.ts";
import type { Hold, InWords, Longest, Report, Trouble } from "./trouble.contract.ts";

/** A report in a sentence or two, for whoever opens the file (slice-033d2, Design 3). */

type Told = Parameters<InWords>[0];

const allowedSaid = (allowed: Longest | undefined): ShownWords | null => {
  if (allowed === undefined) return null;
  return shownWords(
    allowed.is === "ms"
      ? `and is allowed ${inSeconds(allowed.ownMs)} of its own`
      : "and may take as long as it needs",
  );
};

/** What it took, what of that was waiting for locks, and what it's allowed. */
const timeSaid = ({ command, tookMs, waits, allowed }: Told): ShownWords => {
  const waited = durationMsSchema.parse(waits.reduce((sum, { waitedMs }) => sum + waitedMs, 0));
  const waiting = waited === 0 ? null : `${inSeconds(waited)} of it waiting for locks`;
  const [took, ...rest] = [
    `${command} took ${inSeconds(tookMs)}`,
    waiting,
    allowedSaid(allowed),
  ].filter((part) => part !== null);
  return shownWords([took, ...rest].join(", "));
};

/** Each lock's longest hold. */
const longestHolds = (holds: readonly Hold[]): ReadonlyMap<Hold["lock"], DurationMs> =>
  new Map(
    [...Map.groupBy(holds, ({ lock }) => lock)].map(([lock, each]) => [
      lock,
      durationMsSchema.parse(Math.max(...each.map(({ ms }) => ms))),
    ]),
  );

const holdsSaid = ({ holds, allowed }: Told): ShownWords | null => {
  if (holds.length === 0) return null;
  const each = [...longestHolds(holds)].map(
    ([lock, ms]) => `the ${lock} lock for ${inSeconds(ms)}`,
  );
  const most = allowed === undefined ? "" : `, and is allowed ${inSeconds(allowed.holdMs)} of any`;
  return shownWords(`it held ${each.join(", ")}${most}`);
};

/** Said already by the times above. */
const isInItsTimes = ({ is }: Trouble) => is === "held-too-long" || is === "too-slow";

const troublesSaid = ({ troubles }: Pick<Report, "troubles">): readonly ShownWords[] =>
  troubles.filter((trouble) => !isInItsTimes(trouble)).map((trouble) => troubleSaid(trouble));

export const inWords: InWords = (report) =>
  shownWords(
    [
      ...troublesSaid(report),
      timeSaid(report),
      holdsSaid(report),
      report.ended ? null : "it hadn't ended when this was written",
    ]
      .filter((part) => part !== null)
      .join(". "),
  );

/** `report` whole: with what its command's allowed, and what it says in words. */
export const wholeReport = (report: Told): Report => {
  const told = { ...report, allowed: longestOf(report.command) };
  return { ...told, inWords: inWords(told) };
};
