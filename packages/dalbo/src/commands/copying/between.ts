import {
  type Agent,
  type DalboFacts,
  type FactId,
  type FactStore,
  type HeldStore,
  JSONL_FS,
  type KeptOf,
  type LockHold,
} from "dalbo-facts";
import type { StillCurrent } from "dalbo-store-interface";
import type { Context } from "#src/adapters/ports.ts";
import type { Place } from "#src/commands/storeAccess.ts";
import type { JudgedStore } from "#src/facts/layout/version.ts";
import { type Copied, type Held, heldIn, type Left } from "./held.ts";
import { type CopyReached, type SqliteApart, stoppingAt } from "./stopped.ts";

/** A folder's stores, each given what it lacks of the others' (slice-002a2, Design 5; slice-003a3, Design 5). */

/** What was copied, and what was left. */
export interface CopiedOver {
  readonly copied: readonly Copied[];
  readonly left: readonly Left[];
}

/** Held facts as a store keeps them: each its id and its author, as held (slice-003a2a, Design 2). */
const keptOf = (
  held: readonly (Held & { readonly author: Agent })[],
): readonly KeptOf<DalboFacts>[] => held.map(({ id, author, fact }) => ({ id, author, fact }));

/** A fact that says who wrote it. */
const signed = (held: Held): held is Held & { readonly author: Agent } => held.author !== null;

/** Each fact once, by its id. */
const once = (held: readonly Held[]): readonly Held[] => [
  ...new Map(held.map((each) => [each.id, each])).values(),
];

/** The ids among these. */
const idsOf = (held: readonly Held[]): ReadonlySet<FactId> => new Set(held.map((each) => each.id));

/** What a copy is made between: the folder judged, a lost SQLite file's own, and the lock's hold. */
export interface Copying {
  readonly place: Place;
  readonly judged: JudgedStore;
  /** Where SQLite is: the folder's, or a lost file's being filled. */
  readonly sqliteAt: JudgedStore;
  /** The lock's hold when the copy runs under it, which the JSON store's writes use. */
  readonly hold: LockHold | null;
  /** The judging for a copy again, which goes on with a store lost (slice-033b). */
  readonly stillCurrent: StillCurrent;
  /** SQLite's file is filled apart, so it has nothing till it's put in its place. */
  readonly sqliteApart: SqliteApart;
  /** How far it has got, added to as it goes. */
  readonly reached: CopyReached;
}

/** One of the stores copied between: what it holds, and how it takes what it lacks. */
interface Side {
  readonly store: HeldStore;
  readonly rows: readonly Held[];
  /** `kept` is called once it has them, which it does though it fails as it closes after. */
  readonly keep: (rows: readonly KeptOf<DalboFacts>[], kept: () => void) => Promise<void>;
}

type Open = (kind: HeldStore, author: Agent) => Promise<FactStore<DalboFacts>>;

/** SQLite's side, or the JSON store's: opened to be read, and again only if there's something to keep. */
const sideOf = async (open: Open, store: "sqlite" | typeof JSONL_FS, me: Agent): Promise<Side> => {
  await using toRead = await open(store, me);
  const held = await heldIn(toRead);
  return {
    store,
    rows: held,
    keep: async (rows, kept) => {
      await using toKeep = await open(store, me);
      await toKeep.keep(rows);
      kept();
    },
  };
};

/** Evolu's side, over its store, which stays open to the copy's end. */
const evoluSideOf = async (store: FactStore<DalboFacts>): Promise<Side> => {
  const held = await heldIn(store);
  return {
    store: "evolu",
    rows: held,
    keep: async (rows, kept) => {
      await store.keep(rows);
      kept();
    },
  };
};

/** What a side lacks, of all the facts there are: those it takes, and those left. */
const lackedBy = ({ store, rows }: Side, all: readonly Held[], me: Agent) => {
  const ids = idsOf(rows);
  const lacked = all.filter((each) => !ids.has(each.id));
  // Never signed as the runner (cl-rp1's finding 8 on slice-002a, devalbo: "let's compare for
  // now"): a fact with no author is left, said, for the store to be started again. Evolu's takes
  // its author's alone; another's gap is theirs to fill.
  const takes = lacked
    .filter((each) => signed(each))
    .filter((each) => store !== "evolu" || each.author === me);
  const taken = idsOf(takes);
  return { takes, left: lacked.filter((each) => !taken.has(each.id)) };
};

/** One side, and what it's to take. */
interface Lacking {
  readonly side: Side;
  readonly takes: readonly (Held & { readonly author: Agent })[];
}

/** Each side given what it takes, one after another: one that fails says which had theirs (slice-033d2, Design 2). */
const filledInTurn = async (lacking: readonly Lacking[], reached: CopyReached): Promise<void> => {
  for (const { side, takes } of lacking) {
    if (takes.length > 0) {
      const kept = () => {
        reached.add({ is: "filled", store: side.store });
      };
      await stoppingAt(side.store, reached, () => side.keep(keptOf(takes), kept));
    }
  }
};

/** Each side given what it lacks of the others', all compared before any is written. */
const copyOver = async (
  sides: readonly Side[],
  { place: { me }, sqliteApart, reached }: Pick<Copying, "place" | "sqliteApart" | "reached">,
): Promise<CopiedOver> => {
  const all = once(sides.flatMap(({ rows }) => rows));
  const lacking = sides.map((side) => ({ to: side.store, side, ...lackedBy(side, all, me) }));
  const copied = lacking.flatMap(({ to, takes }) => takes.map((held) => ({ held, to })));
  reached.add({ is: "compared", copied, sqliteApart });
  await filledInTurn(lacking, reached);
  return {
    copied,
    left: lacking.flatMap(({ to, left }) => left.map((each) => ({ ...each, missingFrom: to }))),
  };
};

/**
 * Every fact one of the folder's stores holds and another doesn't, copied: between the stores the
 * config's facts are in, two or three (slice-003a3, Design 5).
 */
export const copyBetween = async (ctx: Context, copying: Copying): Promise<CopiedOver> => {
  const {
    place: { me, relay },
    judged,
    sqliteAt,
    hold,
    stillCurrent,
  } = copying;
  const { holds } = judged;
  const open: Open = (kind, author) =>
    ctx.facts.open(kind === "sqlite" ? sqliteAt : judged, {
      kind,
      author,
      relay,
      held: hold,
      stillCurrent,
    });
  const sqlite = holds.includes("sqlite") ? [await sideOf(open, "sqlite", me)] : [];
  const json = holds.includes(JSONL_FS) ? [await sideOf(open, JSONL_FS, me)] : [];
  if (!holds.includes("evolu")) return copyOver([...sqlite, ...json], copying);
  // Evolu as its open gives it, every author's database read and kept to the runner's own (slice-030).
  await using store = await open("evolu", me);
  const evolu = await evoluSideOf(store);
  return await copyOver([...sqlite, evolu, ...json], copying);
};
