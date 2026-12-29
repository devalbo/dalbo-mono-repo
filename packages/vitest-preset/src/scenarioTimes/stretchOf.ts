import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { partMsSchema, startsSchema, type Stretch } from "./scenarioTimes.contract.ts";

/** One stretch of a scenario, from the commands that went in it (slice-031i, Design 4). */

type Ms = Stretch["ms"];

/** From one moment to another, in whole ms by the computer's clock. */
export interface Between {
  readonly from: Ms;
  readonly to: Ms;
}

/** Where a command's own time went, as it said; `starting` and `ending` are the test's to know. */
export type CommandSaid = Pick<
  Stretch,
  | "waitingForLocks"
  | "inPrograms"
  | "inStores"
  | "ownWork"
  | "starting"
  | "ending"
  | "hadCore"
  | "wantedCore"
>;

/** A program that a step started, till it was gone. `said` is null where it told nothing of itself. */
export interface Started extends Between {
  readonly said: CommandSaid | null;
}

type Part = Exclude<keyof CommandSaid, "hadCore" | "wantedCore">;
/** The parts a command's time is in, in the order that two at once share it by. */
const PARTS: readonly Part[] = [
  "waitingForLocks",
  "inPrograms",
  "inStores",
  "ownWork",
  "starting",
  "ending",
];

const lasts = ({ from, to }: Between) => Math.max(0, to - from);
const within = (whole: Between, its: Between): Between => ({
  from: partMsSchema.parse(Math.max(whole.from, its.from)),
  to: partMsSchema.parse(Math.min(whole.to, its.to)),
});

/** How long any of them was going: two at once are told once. */
const covered = (each: readonly Between[]): Ms => {
  const inOrder = each.toSorted((a, b) => a.from - b.from);
  const { ms } = inOrder.reduce(
    (sum, { from, to }) => ({
      ms: sum.ms + Math.max(0, to - Math.max(from, sum.upTo)),
      upTo: Math.max(sum.upTo, to),
    }),
    { ms: 0, upTo: 0 },
  );
  return partMsSchema.parse(ms);
};

const shareSchema = counted("a share of a command's time", z.number().nonnegative());
/** A command as a stretch has it: how much of its time was in it, from none to 1. One that goes on into the next stretch has its parts shared between the two by that. */
interface InIt {
  readonly share: Inferred<typeof shareSchema>;
  readonly said: CommandSaid | null;
}
const inIt = (whole: Between, started: Started): InIt => ({
  share: lasts(within(whole, started)) / Math.max(1, lasts(started)),
  said: started.said,
});

/** What the commands said of one part, all together, not yet rounded. */
const saidOf = (each: readonly InIt[], part: keyof CommandSaid) =>
  each.reduce((sum, { share, said }) => sum + (said === null ? 0 : said[part] * share), 0);

/** The times between one command's beginning or end and the next one's, so each command is in the whole of one or in none of it. */
const pieces = (commands: readonly Between[]): readonly Between[] => {
  const ends = commands.flatMap(({ from, to }) => [from, to]).toSorted((a, b) => a - b);
  return ends.slice(1).map((to, at) => ({ from: partMsSchema.parse(ends[at]), to }));
};

type Shared = Pick<Stretch, Part | "notSaid">;
/**
 * The time any command was going, shared out: in each piece of it, each part up to what's left by then, all rounded together, so they come to the
 * whole. What no command told of is `notSaid`.
 */
const sharedOut = (whole: Between, started: readonly Started[]): Shared => {
  const commands = started.map((one) => within(whole, one));
  const inPieces = pieces(commands).map((piece) => ({
    ms: lasts(piece),
    each: started.map((one) => inIt(piece, one)),
  }));
  const told = (parts: readonly Part[]) =>
    Math.round(
      inPieces.reduce((sum, { ms, each }) => {
        const here = parts.reduce((all, part) => all + saidOf(each, part), 0);
        return sum + Math.min(ms, here);
      }, 0),
    );
  const partAt = (part: Part): Ms => {
    const before = PARTS.slice(0, PARTS.indexOf(part));
    return partMsSchema.parse(told([...before, part]) - told(before));
  };
  return {
    waitingForLocks: partAt("waitingForLocks"),
    inPrograms: partAt("inPrograms"),
    inStores: partAt("inStores"),
    ownWork: partAt("ownWork"),
    starting: partAt("starting"),
    ending: partAt("ending"),
    notSaid: partMsSchema.parse(covered(commands) - told(PARTS)),
  };
};

/** `steps` are the times that a step or a hook was going: what's left of the stretch beside them and the commands is `notTold`. */
export const stretchOf = (
  whole: Between,
  started: readonly Started[],
  steps: readonly Between[],
): Stretch => {
  const inside = started.filter(({ from, to }) => to > whole.from && from < whole.to);
  const each = inside.map((one) => inIt(whole, one));
  const commands = inside.map((one) => within(whole, one));
  const going = covered(commands);
  const told = covered([...commands, ...steps.map((step) => within(whole, step))]);
  return {
    ms: partMsSchema.parse(lasts(whole)),
    ...sharedOut(whole, inside),
    testsOwn: partMsSchema.parse(told - going),
    notTold: partMsSchema.parse(lasts(whole) - told),
    starts: startsSchema.parse(inside.filter(({ from }) => from >= whole.from).length),
    hadCore: partMsSchema.parse(Math.round(saidOf(each, "hadCore"))),
    wantedCore: partMsSchema.parse(Math.round(saidOf(each, "wantedCore"))),
  };
};
