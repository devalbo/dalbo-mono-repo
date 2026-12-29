import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { type FilePath, filePathSchema } from "dalbo-facts";
import {
  partMsSchema,
  type SaidOf,
  scenarioWatched,
  type ScenarioWatched,
  tempFolder,
  testRunOf,
} from "dalbo-vitest-preset";
import {
  type CommandTimes,
  commandTimesSchema,
  TIMES_FILE_NAMED_BY,
} from "#src/recording/usage/commandTimes.contract.ts";

/**
 * The programs that a scenario's steps start, timed from their start till they're gone, with what each dalbo among them said of itself
 * (slice-031i, Design 4). In a run of the whole scenarios alone (Design 5): in any other, nothing's watched or asked.
 */

/** A program started, as far as this looks. */
interface Program {
  readonly pid?: NodeJS.Process["pid"] | undefined;
  readonly once: (event: "close", heard: () => void) => void;
}

/** The scenario being run, and where its commands say their times. */
interface Timed {
  readonly watched: ScenarioWatched;
  readonly file: FilePath;
}
/** One at most: a feature's scenarios run one at a time. */
const now: Timed[] = [];

const RUN = testRunOf();
const isWholeRun = RUN === "whole" || RUN === "daily";

/** A scenario begins: null where this run isn't timed. */
export const scenarioBegins = (): ScenarioWatched | null => {
  if (!isWholeRun) return null;
  const watched = scenarioWatched(() => partMsSchema.parse(Date.now()));
  const file = filePathSchema.parse(join(tempFolder("dalbo-times-"), "commands.jsonl"));
  now.splice(0, now.length, { watched, file });
  return watched;
};

/** What a dalbo is told so that it says its own times: nothing, where they aren't asked for. */
export const timesAsked = (): Readonly<NodeJS.ProcessEnv> =>
  Object.fromEntries(now.map(({ file }) => [TIMES_FILE_NAMED_BY, file]));

/** The line a program wrote, by its process: none where it was killed, or isn't dalbo's. */
const lineOf = (file: FilePath, pid: Program["pid"]): CommandTimes | undefined => {
  const text = existsSync(file) ? readFileSync(file, "utf8") : "";
  return text
    .split("\n")
    .filter((line) => line !== "")
    .map((line) => commandTimesSchema.parse(JSON.parse(line)))
    .findLast((line) => line.pid === pid);
};

/** What the program said of its time, from its start till it was gone. */
const saidBy = (
  line: CommandTimes | undefined,
  { from, to }: Parameters<SaidOf>[0],
): ReturnType<SaidOf> => {
  if (line === undefined) return null;
  return {
    starting: partMsSchema.parse(Math.max(0, line.beganAt - from)),
    waitingForLocks: partMsSchema.parse(line.waitingForLocksMs),
    inPrograms: partMsSchema.parse(line.inProgramsMs),
    inStores: partMsSchema.parse(line.inStoresMs),
    ownWork: partMsSchema.parse(line.ownWorkMs),
    ending: partMsSchema.parse(Math.max(0, to - line.endedAt)),
    hadCore: partMsSchema.parse(line.hadCoreMs),
    wantedCore: partMsSchema.parse(line.wantedCoreMs),
  };
};

/** `child`, just started, timed till it's gone. */
export const programTimed = <C extends Program>(child: C): C => {
  for (const { watched, file } of now) {
    const gone = watched.program();
    child.once("close", () => {
      const line = lineOf(file, child.pid);
      gone((its) => saidBy(line, its));
    });
  }
  return child;
};
