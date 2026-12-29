import { join } from "node:path";
import { type CheckExit, type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import type { TestFileText } from "#src/tags/tags.contract.ts";
import { keptText, keptTimes } from "./keptText.ts";
import { type TimesPath, timesPathSchema } from "./timesOf.ts";
import { atCommitSchema, type LandingTimes } from "./scenarioTimes.contract.ts";
import { toldBeside } from "#src/scenarioTimes/told/toldBeside.ts";
import { toldTogether } from "#src/scenarioTimes/told/toldTogether.ts";

/** `pnpm scenarios:times` (slice-031i, Design 6): where the last whole run's time went; kept for its commit; or two that were kept, compared. */

export const TIMES_USAGE = shownWords(
  "usage: pnpm scenarios:times [--keep <folder> | <folder> --between <commit> <commit>]",
);
const KEPT_AS = "scenario-times.json";

type Commit = LandingTimes["commit"];
export interface TimesPorts {
  /** Where the last whole run wrote its times. */
  readonly lastRun: TimesPath;
  /** A file's text; null where it isn't there. */
  readonly read: (file: TimesPath) => TestFileText | null;
  /** A file written, its folders made. */
  readonly write: (file: TimesPath, text: TestFileText) => void;
  /** The commit the files are, or null where any isn't committed, or git can't say. */
  readonly commitNow: () => Promise<Commit | null>;
}
export interface TimesAnswer {
  readonly exit: CheckExit;
  readonly lines: readonly ShownWords[];
}
const refused = (why: ShownWords): TimesAnswer => ({ exit: 2, lines: [why] });

/** Times, or why there are none to say. */
type Read =
  | { readonly is: "read"; readonly times: LandingTimes }
  | { readonly is: "none"; readonly why: ShownWords };
const none = (why: ShownWords): Read => ({ is: "none", why });

const timesIn = (file: TimesPath, text: TestFileText): Read => {
  try {
    return { is: "read", times: keptTimes(text) };
  } catch (error) {
    return none(shownWords(`${file} can't be read as scenarios' times: ${String(error)}`));
  }
};

const RUN_THEM = "run them whole at this commit: pnpm check:all --cached";
/** The last whole run's, where it's of what's here now. */
const lastRunNow = async ({ lastRun, read, commitNow }: TimesPorts): Promise<Read> => {
  const text = read(lastRun);
  if (text === null) return none(shownWords(`no whole run's times are here; ${RUN_THEM}`));
  const last = timesIn(lastRun, text);
  if (last.is === "none") return last;
  const commit = await commitNow();
  if (commit === null)
    return none(
      shownWords(
        "files here aren't committed, or git can't say, so the times may not be of what's here",
      ),
    );
  return last.times.commit === commit
    ? last
    : none(
        shownWords(`the times here are ${last.times.commit}'s, and this is ${commit}; ${RUN_THEM}`),
      );
};

const fileFor = (folder: TimesPath, commit: Commit): TimesPath =>
  timesPathSchema.parse(join(folder, commit, KEPT_AS));

/** Kept once for a commit: the daily runs at one whose landing has its times already. */
const keep = (folder: TimesPath, times: LandingTimes, { read, write }: TimesPorts): TimesAnswer => {
  const file = fileFor(folder, times.commit);
  if (read(file) !== null)
    return { exit: 0, lines: [shownWords(`${file} is there already, and left as it was`)] };
  write(file, keptText(times));
  return {
    exit: 0,
    lines: [shownWords(`${file}: ${String(times.scenarios.length)} scenarios' times kept`)],
  };
};

const keptFor = (folder: TimesPath, commit: Commit, { read }: TimesPorts): Read => {
  const file = fileFor(folder, commit);
  const text = read(file);
  if (text === null) return none(shownWords(`no times are kept for ${commit} in ${folder}`));
  const kept = timesIn(file, text);
  return kept.is === "none" || kept.times.commit === commit
    ? kept
    : none(shownWords(`${file} says it's ${kept.times.commit}'s`));
};

/** The first beside the second, as `counts:trend` has them: what was, then what is. */
const between = (
  folder: TimesPath,
  [first, second]: readonly [Commit, Commit],
  ports: TimesPorts,
): TimesAnswer => {
  const was = keptFor(folder, first, ports);
  if (was.is === "none") return refused(was.why);
  const now = keptFor(folder, second, ports);
  if (now.is === "none") return refused(now.why);
  return { exit: 0, lines: toldBeside(now.times, was.times) };
};

const folderSchema = timesPathSchema.refine((folder) => !folder.startsWith("-"));
const betweenSchema = z.tuple([
  folderSchema,
  z.literal("--between"),
  atCommitSchema,
  atCommitSchema,
]);
const keepSchema = z.tuple([z.literal("--keep"), folderSchema]);

export const scenariosTimesRun = async (
  argv: Readonly<typeof process.argv>,
  ports: TimesPorts,
): Promise<TimesAnswer> => {
  const two = betweenSchema.safeParse(argv).data;
  if (two !== undefined) {
    const [folder, , first, second] = two;
    return between(folder, [first, second], ports);
  }
  const kept = keepSchema.safeParse(argv).data;
  if (kept === undefined && argv.length > 0) return refused(TIMES_USAGE);
  const last = await lastRunNow(ports);
  if (last.is === "none") return refused(last.why);
  return kept === undefined
    ? { exit: 0, lines: toldTogether(last.times) }
    : keep(kept[1], last.times, ports);
};
