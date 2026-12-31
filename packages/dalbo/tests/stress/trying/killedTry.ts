import type { WriterStep } from "#tests/stress/judging/daily.contract.ts";
import { afterRunsSchema, killedTriedSchema } from "#tests/stress/judging/judged.contract.ts";
import { judgeAfterKill, judgeKilled, judgeWasKilled } from "#tests/stress/judging/judged.ts";
import type { Count } from "#tests/stress/judging/setting.ts";
import { heldIn, type HeldRows, type OneStore, type Row } from "#tests/stress/running/held.ts";
import type { OneTry, RunHere } from "./oneTry.ts";
import { adding, stepped } from "./stepped.ts";
import type { Tried } from "#tests/stress/judging/eachTry.ts";
import type { StressCase } from "#tests/stress/steps/stressWorld.ts";

/** One try of STRESS-04: a writer killed before one of its steps, and what's there after (slice-031e). */

/** What dalbo adds of its own to any command, kept or not whatever became of the slice. */
const OF_ITS_OWN = new Set<Row["type"]>(["commandRan", "measured"]);
interface Beyond {
  readonly store: OneStore;
  readonly rows: Count;
}
type Ids = ReadonlySet<Row["id"]>;
const idsNew = (rows: readonly Row[], had: readonly Row[]): readonly Row["id"][] => {
  const before = new Set(had.map(({ id }) => id));
  return rows
    .filter(({ id, type }) => !before.has(id) && !OF_ITS_OWN.has(type))
    .map(({ id }) => id);
};
export const rowsBeyond = (held: HeldRows, was: HeldRows): readonly Beyond[] =>
  [...held].map(([store, rows]) => ({ store, rows: idsNew(rows, was.get(store) ?? []).length }));
/** The same rows in any store, by their ids: a write that's finished keeps them. */
const idsBeyond = (held: HeldRows, was: HeldRows): Ids =>
  new Set([...held].flatMap(([store, rows]) => idsNew(rows, was.get(store) ?? [])));
const rowsAmong = (held: HeldRows, ids: Ids): readonly Beyond[] =>
  [...held].map(([store, rows]) => ({ store, rows: rows.filter(({ id }) => ids.has(id)).length }));

/** The next command, as the one killed left it; and what it advises, where it's refused for the stores differing. */
const goingOn = async (run: RunHere) => {
  const slices = await run(["slices", "--author", "cl-b"]);
  if (!`${slices.stdout}${slices.stderr}`.includes("STORE_PARITY")) return { slices, copied: null };
  const copy = await run(["facts", "copy", "--author", "cl-b"]);
  const after = await run(["slices", "--author", "cl-b"]);
  return { slices, copied: { copy, slices: after } };
};

/** What was there before, how many rows a whole write makes, and the step it's killed before. */
interface Killed {
  readonly was: HeldRows;
  readonly whole: Count;
  readonly at: WriterStep;
}
export const afterAKill = async (
  world: StressCase,
  { folder, run }: OneTry,
  { was, whole, at }: Killed,
): Promise<Tried> => {
  const { ran: killed } = await stepped(run, at);
  const next = await goingOn(run);
  // Which rows are the killed one's is read before the write after, whose own are none of them.
  const there = await heldIn(folder, world.set);
  const afterRead = rowsBeyond(there, was);
  const its = idsBeyond(there, was);
  const write = await run(adding("third"));
  const then = await heldIn(folder, world.set);
  const afterWrite = rowsAmong(then, its);
  const own = new Set([...idsBeyond(then, was)].filter((id) => !its.has(id)));
  const nextWrite = rowsAmong(then, own);
  const after = judgeAfterKill(afterRunsSchema.parse({ ...next, write }));
  const { slices, copied } = next;
  return {
    ran: [killed, slices, ...(copied === null ? [] : [copied.copy, copied.slices]), write],
    faults: [
      ...judgeWasKilled(killed),
      ...judgeKilled(killedTriedSchema.parse({ after, whole, afterRead, afterWrite, nextWrite })),
    ],
  };
};
