import type { Timestamp } from "dalbo-facts";
import type { CheckLogs, WhyNot } from "./checkLogs.ts";
import type { CheckLogged, CheckTold, RunLogged } from "./dalboCheck.contract.ts";
import type { ToldRead } from "./followed.ts";
import { howToldEnded } from "./howItEnded.ts";

/**
 * A run of checks put in the logs as it goes (slice-003a4, Designs 3, 4 and 13): its start once the program has said what it leaves out, each stage and each
 * check's result as they're told, and its end. Of one whose start couldn't be put there, nothing is.
 */

type LoggedOf<K extends RunLogged["is"]> = Extract<RunLogged, { readonly is: K }>;
type ToldOf<K extends CheckTold["is"]> = Extract<CheckTold, { readonly is: K }>;

/** What was looked at before the program was started. */
export type RunStart = Omit<LoggedOf<"began">, "is" | "leftOut" | "cache">;
export type RunEnd = Pick<LoggedOf<"ended">, "exited" | "treeMoved">;

/** Which part of it isn't in the logs, and why. */
export interface NotRecorded {
  readonly part: "start" | "stages" | "checks" | "end";
  readonly why: NonNullable<WhyNot>;
}

/** How it came out, what it left out where it said, and what of it isn't recorded. */
export interface RunOver
  extends Pick<LoggedOf<"ended">, "how">, Pick<LoggedOf<"began">, "leftOut"> {
  readonly not: readonly NotRecorded[];
}

export interface RunRecorder {
  /** A line it told, or null for one that can't be read: with one of those, it's never a pass. */
  readonly told: (line: ToldRead) => Promise<void>;
  /** What isn't recorded is the first of each part. */
  readonly ended: (end: RunEnd) => Promise<RunOver>;
}

type StageTold = ToldOf<"stage-began"> | ToldOf<"stage-ended">;
const stageHow = (line: StageTold): LoggedOf<"stage">["how"] => {
  if (line.is === "stage-began") return "began";
  return line.passed ? "passed" : "failed";
};

const beginsIn = (first: ToldRead | undefined): ToldOf<"begins"> | null =>
  first?.is === "begins" ? first : null;

/** The start's line, by the first the program told: null of what it leaves out where that's no `begins`, or where it told nothing. */
const beganLine = (start: RunStart, first: ToldRead | undefined): RunLogged => {
  const begins = beginsIn(first);
  return {
    ...start,
    is: "began",
    leftOut: begins?.leavesOut ?? null,
    cache: begins?.cache ?? null,
  };
};

/** What couldn't be put in the logs: the first of each part. */
const missing = () => {
  const missed = new Map<NotRecorded["part"], NotRecorded["why"]>();
  return {
    has: (part: NotRecorded["part"]): boolean => missed.has(part),
    add: (part: NotRecorded["part"], why: WhyNot): void => {
      if (why !== null && !missed.has(part)) missed.set(part, why);
    },
    all: (): readonly NotRecorded[] => [...missed].map(([part, why]) => ({ part, why })),
  };
};

/** The stage a run is in, by what it has told; none before its first. */
const stageIn = (lines: ReadonlySet<ToldRead>): CheckLogged["stage"] | undefined =>
  [...lines].flatMap((line) => (line?.is === "stage-began" ? [line.stage] : [])).at(-1);

/** The run being recorded: where, which, and what it has told. */
interface Recording {
  readonly logs: CheckLogs;
  readonly run: RunStart["run"];
  readonly now: () => Timestamp;
  readonly lines: ReadonlySet<ToldRead>;
  readonly missed: ReturnType<typeof missing>;
}

const addStage = async ({ logs, run, now, missed }: Recording, line: StageTold): Promise<void> => {
  const { stage } = line;
  const why = await logs.addRun({ is: "stage", run, at: now(), stage, how: stageHow(line) });
  missed.add("stages", why);
};

/** A result told in no stage has no place in the log: such a run is no pass either. */
const addResult = async (
  { logs, run, now, lines, missed }: Recording,
  { result }: ToldOf<"check-ended">,
): Promise<void> => {
  const stage = stageIn(lines);
  if (stage === undefined) return;
  const why = await logs.addCheck({ run, at: now(), stage, result });
  missed.add("checks", why);
};

const addTold = async (recording: Recording, line: ToldRead): Promise<void> => {
  if (line?.is === "stage-began" || line?.is === "stage-ended") await addStage(recording, line);
  if (line?.is === "check-ended") await addResult(recording, line);
};

const addEnd = async (
  { logs, run, now, missed }: Recording,
  ended: Pick<LoggedOf<"ended">, "how" | keyof RunEnd>,
): Promise<void> => {
  const why = await logs.addRun({ is: "ended", run, at: now(), ...ended });
  missed.add("end", why);
};

export const recorderOf = (logs: CheckLogs, start: RunStart, now: () => Timestamp): RunRecorder => {
  const lines = new Set<ToldRead>();
  const missed = missing();
  const recording: Recording = { logs, run: start.run, now, lines, missed };
  const begin = async (): Promise<void> => {
    const why = await logs.addRun(beganLine(start, [...lines][0]));
    missed.add("start", why);
  };
  return {
    told: async (line) => {
      const isFirst = lines.size === 0;
      lines.add(line);
      if (isFirst) await begin();
      if (!missed.has("start")) await addTold(recording, line);
    },
    ended: async (end) => {
      if (lines.size === 0) await begin();
      const how = howToldEnded(end.exited, [...lines]);
      if (!missed.has("start")) await addEnd(recording, { how, ...end });
      const leftOut = beginsIn([...lines][0])?.leavesOut ?? null;
      return { how, leftOut, not: missed.all() };
    },
  };
};
