import type { WorkersForWithHeaviest } from "#src/heaviest.contract.ts";
import { type Asking, decided, numbers } from "./onTheComputer.ts";

/**
 * Made-up orders of suites that ask, look, end and are killed (cl-rp1's cases 9, 10 and 12 of slice-031h2). An order is made from its
 * number alone, so one that fails can be run again. After every step what can't be is looked for, and said in words.
 */

type Step = Asking["asked"];
export const LIMIT = 13;
const STEPS = 40;

/** A number under `under`, the same each time for the same order and place: a multiplier and shifts, well mixed. */
const chosen = (order: Step, place: Step, under: Step): Step => {
  const mixed = Math.imul(order * 7919 + place * 104_729 + 1, 2_654_435_761);
  const more = Math.imul(mixed ^ (mixed >>> 15), 2_246_822_519);
  return ((more ^ (more >>> 13)) >>> 0) % under;
};

/** What a suite may be: short, long, typed, left open or one of the heaviest; of a project with a limit of its own, or of one with none. */
const KINDS: readonly Omit<Asking, "asked">[] = [
  { least: 1, most: 2 },
  { least: 1, most: 13 },
  { least: 4, most: 13 },
  { least: 6, most: 6, typed: true },
  { least: 13, most: 13, typed: true },
  { least: 1, most: 1, watching: true },
  { least: 4, most: 13, format: 2 },
  { least: 4, most: 13, usually: 2306 },
  { least: 4, most: 13, tests: "stress" },
  { least: 9, most: 9, typed: true, usually: 400 },
];
const PROJECTS: readonly Pick<Asking, "workspace" | "workspaceMost">[] = [
  { workspace: "dalbo-mono-repo", workspaceMost: null },
  { workspace: "site", workspaceMost: 8 },
  { workspace: "bfg-mono-repo", workspaceMost: 3 },
];

/** What can't be: over the limit, or a project's own, or what the heaviest may have between them; one worker given twice; fewer than was typed; or waiting for good. */
interface Fault {
  readonly what: "over" | "own" | "heaviest" | "twice" | "fewer" | "stuck";
  readonly at: Step;
}
export interface Computer {
  readonly there: readonly Asking[];
  readonly refused: readonly Asking[];
  readonly faults: readonly Fault[];
}
/** The fault, where it's so. */
const fault = (what: Fault["what"], at: Step, so = true): readonly Fault[] =>
  so ? [{ what, at }] : [];
const NOBODY: Computer = { there: [], refused: [], faults: [] };

const running = ({ has = [] }: Asking) => has.length > 0;
/** What the heaviest may have of 13, with 4 kept; and which they are, by the case's own reading. */
const HOLD = 9;
const heavy = ({ usually, tests, watching }: Asking) =>
  watching !== true && ((usually ?? 0) >= 200 || tests === "stress");
const taken = (there: readonly Asking[]) => there.flatMap(({ has = [] }) => has);

/** What can't be, each looked for afresh in all that's there. */
const wrongIn = (there: readonly Asking[], at: Step): Computer["faults"] => {
  const all = taken(there);
  const over = PROJECTS.some(
    ({ workspace, workspaceMost }) =>
      taken(there.filter((each) => each.workspace === workspace)).length > (workspaceMost ?? LIMIT),
  );
  return [
    ...fault("over", at, all.length > LIMIT || all.some((each) => each < 1 || each > LIMIT)),
    ...fault("own", at, over),
    ...fault("heaviest", at, taken(there.filter((each) => heavy(each))).length > HOLD),
    ...fault("twice", at, new Set(all).size < all.length),
  ];
};

/** One that waits looks once: it starts, waits on, or is refused. */
const looked = (
  decide: WorkersForWithHeaviest,
  was: Computer,
  mine: Asking,
  at: Step,
): Computer => {
  const others = was.there.filter((each) => each !== mine);
  const got = decided(decide, mine, others, LIMIT);
  if (got === "wait") return was;
  if (got === "never") return { ...was, there: others, refused: [...was.refused, mine] };
  const there = was.there.map((each) => (each === mine ? { ...mine, has: got } : each));
  const fewer = got.length === 0 || (mine.typed === true && got.length !== mine.most);
  return {
    ...was,
    there,
    faults: [...was.faults, ...wrongIn(there, at), ...fault("fewer", at, fewer)],
  };
};

const stepped =
  (decide: WorkersForWithHeaviest, order: Step) =>
  (was: Computer, at: Step): Computer => {
    const does = chosen(order, at, 10);
    const pick = chosen(order, at + 1000, 1000);
    const waiting = was.there.filter((each) => !running(each));
    const [kind, project] = [KINDS[pick % KINDS.length], PROJECTS[pick % PROJECTS.length]];
    if (does < 4 && kind !== undefined) {
      return { ...was, there: [...was.there, { ...kind, ...project, asked: at + 1 }] };
    }
    const looks = waiting[pick % Math.max(1, waiting.length)];
    if (does < 8) return looks === undefined ? was : looked(decide, was, looks, at);
    const goes = was.there[pick % Math.max(1, was.there.length)];
    return { ...was, there: was.there.filter((each) => each !== goes) };
  };

/** Every one that waits looks, the first that asked first; then all that run end, but those left open. */
const round =
  (decide: WorkersForWithHeaviest) =>
  (was: Computer, at: Step): Computer => {
    const after = was.there
      .filter((each) => !running(each))
      .reduce((now, mine) => looked(decide, now, mine, at), was);
    return {
      ...after,
      there: after.there.filter((each) => !running(each) || each.watching === true),
    };
  };

/** An order run to its end: its steps, then rounds till nobody can still be waiting that ever could start. */
export const orderRun = (decide: WorkersForWithHeaviest, order: Step): Computer => {
  const begun = numbers(1, STEPS).reduce(stepped(decide, order), NOBODY);
  const ended = numbers(STEPS + 1, STEPS * 2).reduce(round(decide), begun);
  const stuck = ended.there
    .filter((each) => !running(each))
    .flatMap(({ asked }) => fault("stuck", asked));
  return { ...ended, faults: [...ended.faults, ...stuck] };
};

interface Amid {
  readonly now: Computer;
  readonly startedAt: Step | null;
}
/** The oldest that runs ends, a short one asks, and all that wait look, the newest first, the worst for one that's waited long. */
const amidOne = (decide: WorkersForWithHeaviest, was: Computer, at: Step): Computer => {
  const oldest = was.there.find((each) => running(each));
  const there = [...was.there.filter((each) => each !== oldest), { asked: at, least: 1, most: 1 }];
  return there
    .filter((each) => !running(each))
    .toSorted((one, other) => other.asked - one.asked)
    .reduce<Computer>((so, mine) => looked(decide, so, mine, at), { ...was, there });
};
/**
 * One that needs many, with a short one asking at every step and the oldest ending at each: the step it starts at, or null where
 * it's passed over for as long as this goes on.
 */
export const startsAmidShortOnes = (
  decide: WorkersForWithHeaviest,
  many: Asking["least"],
): Step | null => {
  const needy: Asking = { asked: 20, least: many, most: many, typed: true };
  const first: Computer = {
    ...NOBODY,
    there: [...numbers(1, LIMIT).map((at) => ({ asked: at, least: 1, most: 1, has: [at] })), needy],
  };
  return numbers(21, 120).reduce<Amid>(
    (was, at) => {
      if (was.startedAt !== null) return was;
      const now = amidOne(decide, was.now, at);
      const started = now.there.some((each) => each.asked === needy.asked && running(each));
      return { now, startedAt: started ? at : null };
    },
    { now: first, startedAt: null },
  ).startedAt;
};
