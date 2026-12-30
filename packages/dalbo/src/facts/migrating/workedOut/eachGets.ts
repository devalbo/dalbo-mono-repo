import {
  type Agent,
  type DalboFacts,
  type FactId,
  factTypeNameSchema,
  type KeptOf,
  type OldRow,
} from "dalbo-facts";
import type { Rewriting, SaysWhatItCantTake } from "dalbo-store-interface";
import { ANY_FACT } from "#src/facts/anyFact.ts";
import type { ToHold } from "./toHold.ts";

/** What each store gets of what they're all to hold, asked of it before any is changed (slice-062h, Design 3, its step 3): it writes nothing. */

type Asks = SaysWhatItCantTake<DalboFacts>["cantTake"];

/** A row that a store won't have, and why: `has-no-author`, which no store takes, or what the store said of it. */
export interface NotTaken {
  readonly row: OldRow;
  readonly why: Awaited<ReturnType<Asks>>[number]["why"] | "has-no-author";
}

/** One that a store holds in its old form, and can't take anew: never one of no author, which isn't written anew. */
export interface Stuck extends Pick<NotTaken, "row"> {
  readonly why: Exclude<NotTaken["why"], "has-no-author">;
}

/** What's done to one store. */
export interface Gets extends Omit<Rewriting<DalboFacts>, "runner"> {
  /** Rows that it lacks and can't take: said, and the rest goes on. */
  readonly left: readonly NotTaken[];
  /** Rows that it holds in their old form and can't take anew: the run is refused, nothing changed. */
  readonly stuck: readonly Stuck[];
}

/** As whom a store is asked, and given its rows. Each of the two is given a part of it, where they have none yet. */
export interface AskedAs {
  /** Who runs it now. */
  readonly runner: Agent;
  /** Whose the `migrated` labels are: whoever began it, where a run that stopped is gone on with. */
  readonly labelsBy: Agent;
}

/** Rows a store is asked of as one of them. */
interface AsOne<R> {
  readonly as: Agent;
  readonly rows: readonly R[];
}

/** `rows` by whom the store is asked of them: the labels' author's own, and the rest. */
export const askedAs = <R extends { readonly author: Agent }>(
  rows: readonly R[],
  { runner, labelsBy }: AskedAs,
): readonly AsOne<R>[] =>
  runner === labelsBy
    ? [{ as: runner, rows }]
    : [
        { as: runner, rows: rows.filter(({ author }) => author !== labelsBy) },
        { as: labelsBy, rows: rows.filter(({ author }) => author === labelsBy) },
      ];

/** A store as it's asked: as whom, the rows it has now, and what it says it can't take. */
export interface Asked extends AskedAs {
  readonly own: readonly OldRow[];
  readonly cantTake: Asks;
}

/** A row that has an author, as a store keeps it. */
const keptOf = ({ type, id, author, fields }: OldRow): readonly KeptOf<DalboFacts>[] =>
  author === null ? [] : [{ id, author, fact: ANY_FACT.parse({ type, ...fields }) }];

/** Why each that it can't take isn't taken, by its id. */
const whyNot = async (
  lacked: readonly OldRow[],
  { runner, labelsBy, cantTake }: Asked,
): Promise<ReadonlyMap<FactId, NotTaken["why"]>> => {
  const kept = lacked.flatMap((row) => keptOf(row));
  const asked = askedAs(kept, { runner, labelsBy });
  const said = await Promise.all(asked.map(({ as, rows }) => cantTake(as, rows)));
  const nobodys = lacked.filter(({ author }) => author === null);
  return new Map<FactId, NotTaken["why"]>([
    ...nobodys.map(({ id }): [FactId, NotTaken["why"]] => [id, "has-no-author"]),
    ...said.flat().map(({ row, why }): [FactId, NotTaken["why"]] => [row.id, why]),
  ]);
};

/** What the store gets of `hold`: all it lacks but what it can't take, and rid of what's gone that it has. */
export const eachGets = async (
  { gone, rows, ids }: Omit<ToHold, "madeOf">,
  asked: Asked,
): Promise<Gets> => {
  const own = new Set(asked.own.map(({ id }) => id));
  const goes = new Set(gone);
  const lacked = rows.filter(({ id }) => !own.has(id));
  const refusals = await whyNot(lacked, asked);
  const notTaken = lacked.flatMap((row): readonly NotTaken[] => {
    const why = refusals.get(row.id);
    return why === undefined ? [] : [{ row, why }];
  });
  // Not a label or a relation made beside one: no store has ever held those.
  const heldOld = new Set([...ids].flatMap(([old, anew]) => (own.has(old) ? [anew] : [])));
  const stuck = notTaken.flatMap(({ row, why }): readonly Stuck[] =>
    why !== "has-no-author" && heldOld.has(row.id) ? [{ row, why }] : [],
  );
  const isStuck = new Set(stuck.map(({ row }) => row.id));
  return {
    gone: asked.own
      .filter(({ id }) => goes.has(id))
      .map(({ type, id }) => ({ type: factTypeNameSchema.parse(type), id })),
    rows: lacked.filter(({ id }) => !refusals.has(id)).flatMap((row) => keptOf(row)),
    left: notTaken.filter(({ row }) => !isStuck.has(row.id)),
    stuck,
  };
};
