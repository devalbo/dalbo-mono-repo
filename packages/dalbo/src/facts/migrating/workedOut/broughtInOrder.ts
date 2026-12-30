import type { Agent, HeldStore } from "dalbo-facts";
import type { StoreToMigrate } from "#src/facts/layout/keeping.ts";
import { type AskedAs, askedAs } from "./eachGets.ts";
import type { StorePlan, ToDo } from "./migratePlan.ts";

/** A run of `facts migrate` done, in the one order that lets it be stopped anywhere and only run again (slice-062h, Design 3, its steps 4 to 7). */

/** What's done round the stores, each by whoever has the folder. */
export interface RunDoes {
  /** What it's bringing them to, kept whole, before any is changed. */
  readonly keep: () => Promise<void>;
  /** An older one backed up, where it's one that is. */
  readonly backUp: (store: HeldStore) => Promise<void>;
  /** The lost ones made again, and filled from the others. */
  readonly fill: () => Promise<void>;
  /** One store's version written in the config. */
  readonly version: (store: HeldStore) => Promise<void>;
  /** The notes of stopped writes seen to, and the pages left to be made. */
  readonly notes: () => Promise<void>;
  readonly forget: () => Promise<void>;
}

/** As whom each store is given its rows, and which the config has at an older version, lost ones too. */
export interface RunBy extends AskedAs {
  readonly older: ReadonlySet<HeldStore>;
}

/** Whose part of a store was opened or made, where each author has their own. */
export type Brought = ReadonlyMap<HeldStore, readonly Agent[]>;

/** The rest first, with what goes, and then the labels: stopped between the two, what was kept has them all still. */
const given = async (
  { of: { keeping }, gone, rows }: StorePlan,
  by: AskedAs,
): Promise<readonly Agent[]> => {
  const made: Agent[] = [];
  for (const [at, { as: runner, rows: theirs }] of askedAs(rows, by).entries()) {
    const goes = at === 0 ? gone : [];
    if (goes.length + theirs.length > 0) {
      const opened = await keeping.rewritten({ runner, gone: goes, rows: theirs });
      made.push(...opened);
    }
  }
  return made;
};

/** One store given what it lacks: an older one backed up and brought up before that. */
const storeBrought = async (
  plan: StorePlan,
  by: RunBy,
  backUp: RunDoes["backUp"],
): Promise<readonly Agent[]> => {
  const { store, keeping } = plan.of;
  if (!by.older.has(store)) return given(plan, by);
  await backUp(store);
  const opened = await keeping.broughtUp();
  const made = await given(plan, by);
  return [...opened, ...made];
};

type WritesVersions = (stores: readonly Pick<StoreToMigrate, "store">[]) => Promise<void>;

interface There extends Pick<RunDoes, "backUp"> {
  /** Those of them that are older, but for the last of all. */
  readonly versionsOf: WritesVersions;
}

/** Those that are there, the current ones first. */
const thereBrought = async (
  each: readonly StorePlan[],
  by: RunBy,
  { backUp, versionsOf }: There,
): Promise<Brought> => {
  const isOlder = ({ of }: StorePlan): boolean => by.older.has(of.store);
  const brought = new Map<HeldStore, readonly Agent[]>();
  for (const plan of [
    ...each.filter((one) => !isOlder(one)),
    ...each.filter((one) => isOlder(one)),
  ]) {
    const made = await storeBrought(plan, by, backUp);
    brought.set(plan.of.store, made);
    await versionsOf([plan.of]);
  }
  return brought;
};

/**
 * The current ones first, then the older, then the lost. **The last version to be written waits till all else is done,** so that till then every other
 * command is refused and told to run this again; and what was kept goes after that.
 */
export const broughtInOrder = async (
  { each, lost }: ToDo,
  by: RunBy,
  does: RunDoes,
): Promise<Brought> => {
  const [last, ...sooner] = [...each, ...lost]
    .map(({ of: { store } }) => store)
    .filter((store) => by.older.has(store))
    .toReversed();
  const versionsOf: WritesVersions = async (stores) => {
    for (const { store } of stores) if (sooner.includes(store)) await does.version(store);
  };
  await does.keep();
  const brought = await thereBrought(each, by, { backUp: does.backUp, versionsOf });
  if (lost.length > 0) await does.fill();
  await versionsOf(lost.map(({ of }) => of));
  await does.notes();
  if (last !== undefined) await does.version(last);
  await does.forget();
  return brought;
};
