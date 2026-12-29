import { durationMsSchema } from "dalbo-facts";
import type { StepDone, Stretch } from "#src/recording/trouble/trouble.contract.ts";
import { timeIn } from "#src/recording/trouble/steps.ts";
import type { CommandTimes, StepKind } from "./commandTimes.contract.ts";

/** Where one command's time went, in parts that no two have at once (slice-031i, Design 2). */

/** What a command did and waited for, by the clock its steps are timed by. */
export interface CommandSeen {
  readonly whole: Stretch;
  /** Its waits for a lock, those given up too. */
  readonly waits: readonly Stretch[];
  readonly steps: readonly Pick<StepDone, "kind" | "from" | "to">[];
}

/** Its process, and when it began and ended by the computer's clock. */
export type CommandRan = Pick<CommandTimes, "pid" | "beganAt" | "endedAt">;

/** What Node says of it between the two: how long its loop had nothing to do, and how long its main thread had a core. */
export interface CoreSeen {
  readonly idleMs: Stretch["to"];
  readonly hadCoreMs: Stretch["to"];
  /** Programs waited for the sync way, and waits for SQLite's lock, which are neither. */
  readonly syncMs: Stretch["to"];
}

type Parts = Pick<CommandTimes, "waitingForLocksMs" | "inProgramsMs" | "inStoresMs" | "ownWorkMs">;

/**
 * Each part is what it adds to those before it, all of them rounded down together, so two at once are told once, under the first, and the four come to
 * the whole to the ms.
 */
const partsOf = (
  { whole, waits, steps }: CommandSeen,
  wholeMs: CommandTimes["ownWorkMs"],
): Parts => {
  const of = (kind: StepKind): readonly Stretch[] => steps.filter((step) => step.kind === kind);
  const locks = [...waits, ...of("lock")];
  const programs = [...locks, ...of("program")];
  const upTo = (stretches: readonly Stretch[]) => Math.min(timeIn(whole, stretches), wholeMs);
  const [byLocks, byPrograms, byStores] = [
    upTo(locks),
    upTo(programs),
    upTo([...programs, ...of("store")]),
  ];
  return {
    waitingForLocksMs: durationMsSchema.parse(byLocks),
    inProgramsMs: durationMsSchema.parse(byPrograms - byLocks),
    inStoresMs: durationMsSchema.parse(byStores - byPrograms),
    ownWorkMs: durationMsSchema.parse(wholeMs - byStores),
  };
};

const lasted = ({ beganAt, endedAt }: Pick<CommandRan, "beganAt" | "endedAt">) =>
  durationMsSchema.parse(Math.max(0, endedAt - beganAt));

/** What's left once it had nothing to do, had a core, and waited with its thread stopped: none where the two clocks would make it less. */
const coreOf = (
  { idleMs, hadCoreMs, syncMs }: CoreSeen,
  wholeMs: CommandTimes["ownWorkMs"],
): Pick<CommandTimes, "nothingToDoMs" | "hadCoreMs" | "wantedCoreMs"> => ({
  nothingToDoMs: durationMsSchema.parse(Math.round(idleMs)),
  hadCoreMs: durationMsSchema.parse(Math.round(hadCoreMs)),
  wantedCoreMs: durationMsSchema.parse(
    Math.max(0, wholeMs - Math.round(idleMs + syncMs) - Math.round(hadCoreMs)),
  ),
});

export const commandTimesOf = (
  ran: CommandRan,
  seen: CommandSeen,
  core: CoreSeen,
): CommandTimes => ({
  ...ran,
  ...partsOf(seen, lasted(ran)),
  ...coreOf(core, lasted(ran)),
});
