import type { Agent, OldRow } from "dalbo-facts";
import type { StoreToMigrate } from "#src/facts/layout/keeping.ts";
import { type AskedAs, eachGets, type Gets } from "./eachGets.ts";
import type { Found } from "#src/facts/migrating/migrateKept.ts";
import type { Rewriter } from "#src/facts/migrating/rewrite.ts";
import { foundIn, foundSince, lackedOf, type RowsOf, type ToHold, toHold } from "./toHold.ts";

/** What a run of `facts migrate` is to do, worked out whole before any store is changed (slice-062h, Design 3, its steps 1 to 3): it writes nothing. */

/** What a run goes by. */
export interface PlannedFrom {
  readonly stores: readonly StoreToMigrate[];
  /** What an older dalbo's stopped run left of a store: they may be nowhere else. */
  readonly before: readonly RowsOf[];
  /** What a run that stopped had found; null where none did. */
  readonly kept: readonly Found[] | null;
  /** Whose the `migrated` labels are: the stopped run's runner, where one goes on. */
  readonly by: Rewriter;
  /** Who runs it now, who is given a part of each store: theirs is never a row whose author isn't here. */
  readonly runner: Agent;
}

/** One store that's there, and what it gets. */
export interface StorePlan extends Gets {
  readonly of: StoreToMigrate;
  /** Of what it gets, the rows that others had and it hadn't, however often the run was stopped. */
  readonly lacked: readonly OldRow[];
}

/** One that's made again, and the rows it can't be filled with. */
export type LostPlan = Pick<StorePlan, "of" | "left">;

/** What every store is brought to, and by what each. */
export interface MigratePlan {
  readonly is: "plan";
  readonly found: readonly Found[];
  readonly hold: ToHold;
  readonly each: readonly StorePlan[];
  /** Those whose files aren't there: made again, and filled from the others. */
  readonly lost: readonly LostPlan[];
}

/** What's done to the stores: those that are there, and those that are lost. */
export type ToDo = Pick<MigratePlan, "each" | "lost">;

/** A row that two stores have as two authors': one of them has gone wrong, and nothing says which. */
export interface TwoAuthors {
  readonly row: OldRow;
  readonly whose: readonly (Pick<RowsOf, "store"> & { readonly author: Agent | null })[];
}

/** The first of each store's that isn't its author's in another. */
const twoAuthorsIn = (reads: readonly RowsOf[]): readonly TwoAuthors[] => {
  const all = reads.flatMap(({ store, rows }) => rows.map((row) => ({ store, row })));
  return [...Map.groupBy(all, ({ row }) => row.id).values()].flatMap((same) => {
    const whose = same.map(({ store, row: { author } }) => ({ store, author }));
    return new Set(whose.map(({ author }) => author)).size > 1
      ? same.slice(0, 1).map(({ row }) => ({ row, whose }))
      : [];
  });
};

/** A store's rows, read. */
interface Read extends RowsOf {
  readonly of: StoreToMigrate;
}

const planOf = async (
  { of, rows: own }: Read,
  { found, hold }: Pick<MigratePlan, "found" | "hold">,
  as: AskedAs,
): Promise<StorePlan> => {
  const { cantTake } = of.keeping;
  const gets = await eachGets(hold, { ...as, own, cantTake });
  const left = new Set(gets.left.map(({ row }) => row.id));
  const lacked = lackedOf(of.store, found, hold).filter(({ id }) => !left.has(id));
  return { ...gets, of, lacked };
};

const lostPlan = async (of: StoreToMigrate, hold: ToHold, as: AskedAs): Promise<LostPlan> => {
  const { cantTake } = of.keeping;
  const { left } = await eachGets(hold, { ...as, own: [], cantTake });
  return { of, left };
};

/** No plan: the rows that two stores have as two authors'. */
export interface NoPlan {
  readonly is: "two-authors";
  readonly rows: readonly TwoAuthors[];
}

const foundBy = (
  { kept, before, by }: Omit<PlannedFrom, "stores" | "runner">,
  reads: readonly RowsOf[],
): Promise<readonly Found[]> => {
  const all = [...before, ...reads];
  return kept === null ? Promise.resolve(foundIn(all)) : foundSince(kept, all, by);
};

/** The plan; or the rows that two stores have as two authors', and nothing is worked out. */
export const migratePlan = async ({
  stores,
  before,
  kept,
  by,
  runner,
}: PlannedFrom): Promise<MigratePlan | NoPlan> => {
  const there = stores.filter(({ keeping }) => keeping.isThere());
  const reads = await Promise.all(
    there.map(async (of): Promise<Read> => {
      const rows = await of.rowsFound();
      return { of, store: of.store, rows };
    }),
  );
  const rows = twoAuthorsIn(reads);
  if (rows.length > 0) return { is: "two-authors", rows };
  const found = await foundBy({ kept, before, by }, reads);
  const held = new Set(reads.flatMap((read) => read.rows.map(({ id }) => id)));
  const hold = await toHold(found, held, by);
  const as = { runner, labelsBy: by.runner };
  const each = await Promise.all(reads.map((read) => planOf(read, { found, hold }, as)));
  const lost = await Promise.all(
    stores
      .filter((store) => !there.includes(store))
      .map((of) => lostPlan(of, hold, { runner, labelsBy: runner })),
  );
  return { is: "plan", found, hold, each, lost };
};
