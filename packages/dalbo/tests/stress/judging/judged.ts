import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  type JudgeAfterKill,
  type JudgeKilled,
  type JudgeRecords,
  type JudgeSends,
  type heldMessageSchema,
  type Ran,
  type TryFault,
  tryFaultSchema,
} from "./judged.contract.ts";
import { afterKillSchema } from "./daily.contract.ts";

/** What says whether one try of a stress case went right (slice-031e, DAILY-01b). */

type Held = Inferred<typeof heldMessageSchema>;

export const fault = (
  is: TryFault["is"],
  what: z.input<typeof tryFaultSchema>["what"],
  store: TryFault["store"],
): TryFault => tryFaultSchema.parse({ is, store, what });

/** What's wrong with how a command ended; null where it exited 0 and said nothing on stderr. */
export const wrongWith = ({ typed, exit, pastItsBound, stderr }: Ran): TryFault | null => {
  if (pastItsBound) return fault("past-its-bound", typed, null);
  if (exit !== 0) return fault("refused", `${typed}: exit ${exit ?? "by a signal"}`, null);
  return stderr === "" ? null : fault("said-on-stderr", typed, null);
};

/** Each value that's in the list more than once, once. */
export const twice = <Value>(values: readonly Value[]): readonly Value[] => [
  ...new Set(values.filter((value, at) => values.indexOf(value) !== at)),
];

const wordsSchema = tryFaultSchema.shape.what;
type Words = TryFault["what"];
const messageOf = ({ by, words }: Pick<Held, "by" | "words">): Words =>
  wordsSchema.parse(`${by}: ${words}`);
const numberOf = ({ by, number }: Held): Words => wordsSchema.parse(`${by}/${number}`);

type Tried = Parameters<JudgeSends>[0];

/** What's wrong in one store: each message asked for is there once, nothing else is, and no number twice. */
const wrongIn = (
  { asked, before }: Tried,
  { store, has }: Tried["held"][number],
): readonly TryFault[] => {
  const wanted = asked.map((one) => messageOf(one));
  const there = has.map((one) => messageOf(one));
  const numbers = [...before, ...has].map((one) => numberOf(one));
  return [
    ...wanted
      .filter((message) => !there.includes(message))
      .map((message) => fault("lost", message, store)),
    ...twice(there).map((message) => fault("kept-twice", message, store)),
    ...there
      .filter((message) => !wanted.includes(message))
      .map((message) => fault("not-sent", message, store)),
    ...twice(numbers).map((number) => fault("number-twice", number, store)),
  ];
};

/** A thing as text, so that two stores' can be held beside each other. */
export const comparedSchema = defaultBranded("StressCompared", z.string().min(1)).schema();
export type Compared = Inferred<typeof comparedSchema>;
/** Whether the lists are the same whatever their order. */
export const allAlike = (lists: readonly (readonly Compared[])[]): boolean =>
  new Set(lists.map((list) => JSON.stringify(list.toSorted()))).size <= 1;

export const judgeSends: JudgeSends = (tried) => {
  const { ran, asked, held } = tried;
  const looked = ran.length > 0 && asked.length > 0 && held.length > 0;
  const alike = allAlike(
    held.map(({ has }) =>
      has.map((one) => comparedSchema.parse(`${numberOf(one)} ${messageOf(one)}`)),
    ),
  );
  return [
    ...ran.map((run) => wrongWith(run)).filter((one) => one !== null),
    ...(looked ? [] : [fault("nothing-looked-at", "no command, no message or no store", null)]),
    ...held.flatMap((store) => wrongIn(tried, store)),
    ...(alike ? [] : [fault("stores-differ", "a message or its number", null)]),
  ];
};

const worked = (run: Ran): boolean => wrongWith(run) === null;
const printedBy = ({ typed, exit, stdout, stderr }: Ran): Words =>
  wordsSchema.parse(`${typed}: exit ${exit ?? "by a signal"}\n${stdout}${stderr}`);

/** The stores differing, and saying so: the one refusal a kill may leave, which `facts copy` puts right. */
const saysParity = (run: Ran): boolean =>
  !run.pastItsBound && run.exit !== 0 && /\bSTORE_PARITY\b/u.test(run.stdout + run.stderr);

export const judgeAfterKill: JudgeAfterKill = ({ slices, copied, write }) => {
  const byAdvice = saysParity(slices) && copied !== null;
  const failed = [...(byAdvice ? [copied.copy, copied.slices] : [slices]), write].find(
    (run) => !worked(run),
  );
  if (failed !== undefined) {
    return afterKillSchema.parse({ is: "broken", printed: printedBy(failed) });
  }
  return byAdvice ? { is: "worked-by-its-advice", code: "STORE_PARITY" } : { is: "worked" };
};

export const judgeKilled: JudgeKilled = ({ after, whole, held }) => {
  const rowsOf = ({ rows }: (typeof held)[number]) => `${rows} of its ${whole} rows`;
  const half = held.filter(({ rows }) => Number(rows) !== 0 && Number(rows) !== Number(whole));
  const differ = half.length === 0 && new Set(held.map(({ rows }) => rows)).size > 1;
  return [
    ...(after.is === "broken" ? [fault("broken", after.printed, null)] : []),
    ...(held.length === 0 ? [fault("nothing-looked-at", "no store", null)] : []),
    ...half.map((one) => fault("half-there", rowsOf(one), one.store)),
    ...(differ
      ? [fault("stores-differ", held.map((one) => `${one.store}: ${rowsOf(one)}`).join(", "), null)]
      : []),
  ];
};

export const judgeRecords: JudgeRecords = ({ run, kept }) => [
  ...(kept.length === 0 ? [fault("nothing-looked-at", "no store", null)] : []),
  ...kept
    .filter(({ records }) => Number(records) !== Number(run))
    .map(({ store, records }) =>
      fault("record-lost", `${records} of ${run} commands' records`, store),
    ),
];

/** A writer meant to be killed that ended by itself: the try tried nothing. */
export const judgeWasKilled = (run: Ran): readonly TryFault[] =>
  run.exit === null && !run.pastItsBound ? [] : [fault("not-killed", printedBy(run), null)];
