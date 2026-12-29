import { readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { type FilePath, filePathSchema, type fileTextSchema } from "dalbo-facts";
import {
  commandNamedSchema,
  partMsSchema,
  type SaidOf,
  scenarioWatched,
  type ScenarioWatched,
  tempFolder,
  testRunOf,
} from "dalbo-vitest-preset";
import type { z } from "zod";
import type { ToolArg } from "#src/adapters/ports.ts";
import { CATALOG } from "#src/catalog/catalog.ts";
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

/** A line of times, read: none where it's half of one, as a full disk leaves it. */
const timesIn = (line: z.input<typeof fileTextSchema>): readonly CommandTimes[] => {
  try {
    return [commandTimesSchema.parse(JSON.parse(line))];
  } catch {
    return [];
  }
};
/**
 * The line a program wrote, by its process: none where it was killed, isn't dalbo's, or wrote none that can be read. **Never thrown:** it's asked as the
 * program closes, before the step that waits for that hears it, so a throw would hang the step (cl-vk7/910#2).
 */
export const lineOf = (file: FilePath, pid: Program["pid"]): CommandTimes | undefined => {
  try {
    const lines = readFileSync(file, "utf8").split("\n");
    return lines.flatMap((line) => timesIn(line)).findLast((line) => line.pid === pid);
  } catch {
    return undefined;
  }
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

type CommandNamed = Parameters<ScenarioWatched["program"]>[0];
/**
 * What a bin started with these words is timed as: dalbo's command by its catalog entry, `facts copy`, the longest there is that they begin with, and
 * `dalbo` where they begin with none; another bin by its own name, `scrub-check`.
 */
export const timedAs = (bin: FilePath, words: readonly ToolArg[]): CommandNamed => {
  const name = basename(bin, ".ts");
  const said = `${words.join(" ")} `;
  const ids = CATALOG.commands.map(({ id }) => id).filter((id) => said.startsWith(`${id} `));
  const command = ids.toSorted((a, b) => b.length - a.length)[0] ?? "dalbo";
  return commandNamedSchema.parse(
    name === "dalbo" ? command : name.replaceAll(/[A-Z]/gu, (letter) => `-${letter.toLowerCase()}`),
  );
};

/** `child`, just started, timed till it's gone, as `command`; null for one that's no program of dalbo's. */
export const programTimed = <C extends Program>(command: CommandNamed, child: C): C => {
  for (const { watched, file } of now) {
    const gone = watched.program(command);
    child.once("close", () => {
      const line = lineOf(file, child.pid);
      gone((its) => saidBy(line, its));
    });
  }
  return child;
};
