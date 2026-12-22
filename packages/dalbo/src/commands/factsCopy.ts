import type { Context, FilePath } from "../adapters/ports.ts";
import {
  type DalboFacts,
  FACTS,
  type FactId,
  type FactOf,
  type FactType,
  type FactTypeName,
  factOfSchema,
  factTypeNameSchema,
  type StoredOf,
} from "../facts/schema.ts";
import type { Agent } from "../facts/sliceSchema.ts";
import type { FactStore, KeptOf } from "../facts/store.ts";
import { type CommandResult, succeeded } from "./result.ts";
import { type JudgedWhere, judgedToCopy, stillCurrentBy, StoreMovedOn } from "./store/judged.ts";
import { type Place, placeOf, whereOf, type WriteArgs } from "./storeAccess.ts";
import type { JudgedStore } from "../facts/layout/version.ts";
import type { JsonRoot } from "../facts/json/jsonFiles.ts";
import { StoreUnreadable } from "../facts/json/jsonRead.ts";
import type { StillCurrent } from "../commits/checkpoint.contract.ts";
import type { LockHold } from "../facts/json/lockHeld.ts";
import type { HeldStore } from "../facts/storeWhere.ts";
import { logUnreadable, refusedBy, relaySlowRefusal } from "./store/refusals.ts";
import { RelaySlow } from "../facts/evolu/waitFor.ts";
import { JSONL_FS } from "../facts/storeWhere.ts";

/** Any of dalbo's facts, by its type: a stored row's fields made a fact again, to copy it. */
export const ANY_FACT = factOfSchema(FACTS);

/** dalbo's fact types, from its schema. */
export const FACT_TYPES: readonly FactType<DalboFacts>[] = Object.keys(FACTS).filter(
  (name): name is FactType<DalboFacts> => name in FACTS,
);

/** A fact as one store or another holds it: its type, its row, and the fact again. */
interface Held {
  readonly type: FactTypeName;
  readonly id: FactId;
  readonly author: Agent | null;
  readonly fact: FactOf<DalboFacts>;
}

/** A store's rows of every type, each as held. */
const heldIn = async (store: FactStore<DalboFacts>): Promise<readonly Held[]> => {
  const rows = await Promise.all(
    FACT_TYPES.map(async (type) =>
      (await store.list(type)).map((row: StoredOf<DalboFacts, typeof type>) => {
        const { id, author, ...fields } = row;
        return {
          type: factTypeNameSchema.parse(type),
          id,
          author,
          fact: ANY_FACT.parse({ type, ...fields }),
        };
      }),
    ),
  );
  return rows.flat();
};

/** A fact copied: where to. */
export interface Copied {
  readonly held: Held;
  readonly to: HeldStore;
}

/** A fact left: where it's missing, and so what it needs. */
export interface Left extends Held {
  readonly missingFrom: HeldStore;
}

/** The lost stores made, filled from the others: SQLite's file, the JSON store under its root. */
export interface MadeAgain {
  readonly sqlite: boolean;
  readonly json: JsonRoot | null;
}

/**
 * What `facts copy` did: each fact copied, and each it left: another author's for them to copy,
 * and one with no author, which no store takes as anyone's.
 */
export interface CopyDone {
  readonly copied: readonly Copied[];
  readonly left: readonly Left[];
  readonly made: MadeAgain;
  /** With one store there's nothing to copy between, and nothing is looked at (choice 9). */
  readonly one: boolean;
}

const NONE_MADE: MadeAgain = { sqlite: false, json: null };
const NOTHING_BETWEEN: CopyDone = { copied: [], left: [], made: NONE_MADE, one: true };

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
interface Copying {
  readonly place: Place;
  readonly judged: JudgedStore;
  /** Where SQLite is: the folder's, or a lost file's being filled. */
  readonly sqliteAt: JudgedStore;
  /** The lock's hold when the copy runs under it, which the JSON store's writes use. */
  readonly hold: LockHold | null;
  /** The judging for a copy again, which goes on with a store lost (slice-033b). */
  readonly stillCurrent: StillCurrent;
}

/** One of the stores copied between: what it holds, and how it takes what it lacks. */
interface Side {
  readonly store: HeldStore;
  readonly rows: readonly Held[];
  readonly keep: (rows: readonly KeptOf<DalboFacts>[]) => Promise<unknown>;
}

type Open = (kind: HeldStore, author: Agent) => Promise<FactStore<DalboFacts>>;

/** SQLite's side, or the JSON store's: opened to be read, and again only if there's something to keep. */
const sideOf = async (open: Open, store: "sqlite" | typeof JSONL_FS, me: Agent): Promise<Side> => {
  await using toRead = await open(store, me);
  return {
    store,
    rows: await heldIn(toRead),
    keep: async (rows) => {
      await using toKeep = await open(store, me);
      return await toKeep.keep(rows);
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

/** Each side given what it lacks of the others', all compared before any is written. */
const copyOver = async (
  sides: readonly Side[],
  me: Agent,
): Promise<Pick<CopyDone, "copied" | "left">> => {
  const all = once(sides.flatMap(({ rows }) => rows));
  const copied: Copied[] = [];
  const left: Left[] = [];
  for (const { side, lacked } of sides.map((each) => ({
    side: each,
    lacked: lackedBy(each, all, me),
  }))) {
    if (lacked.takes.length > 0) await side.keep(keptOf(lacked.takes));
    copied.push(...lacked.takes.map((held) => ({ held, to: side.store })));
    left.push(...lacked.left.map((each) => ({ ...each, missingFrom: side.store })));
  }
  return { copied, left };
};

/**
 * Every fact one of the folder's stores holds and another doesn't, copied: between the stores the
 * config's facts are in, two or three (slice-003a3, Design 5).
 */
const copyBetween = async (
  ctx: Context,
  { place: { me, relay }, judged, sqliteAt, hold, stillCurrent }: Copying,
): Promise<Pick<CopyDone, "copied" | "left">> => {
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
  if (!holds.includes("evolu")) return copyOver([...sqlite, ...json], me);
  // Evolu as its open gives it, every author's database read and kept to the runner's own (slice-030).
  await using store = await open("evolu", me);
  const evolu: Side = {
    store: "evolu",
    rows: await heldIn(store),
    keep: (kept) => store.keep(kept),
  };
  return await copyOver([...sqlite, evolu, ...json], me);
};

/**
 * A store lost, filled under the lock (choice 9), the folder looked at again once it's held, as
 * another copy may have filled it: SQLite's file filled apart and put in its place once whole;
 * Evolu's folder made again as its author's database opens; the JSON store filled by one `keep`,
 * whole by its journal, under the hold (slice-003a3, Design 6), its folder there even with no fact
 * to fill it with.
 */
const filling = (
  ctx: Context,
  place: Place,
  where: JudgedWhere,
): Promise<CommandResult<CopyDone>> =>
  ctx.facts.holdingLock(where.folder, async (hold) => {
    const again = await judgedToCopy(ctx, where);
    if (!again.success) return again;
    if (again.data.is === "one") return succeeded(NOTHING_BETWEEN);
    const { judged, missing } = again.data;
    const fill = missing.includes("sqlite") ? await ctx.facts.fillSqlite(where.folder) : null;
    const done = await copyBetween(ctx, {
      place,
      judged,
      sqliteAt: fill === null ? judged : fill.store,
      hold,
      stillCurrent: stillCurrentBy(() => judgedToCopy(ctx, where)),
    });
    await fill?.done();
    const json = missing.includes(JSONL_FS) ? (await ctx.facts.makeJson(judged)).root : null;
    return succeeded({ ...done, made: { sqlite: fill !== null, json }, one: false });
  });

/** The copy made, as the folder is found: one store, every store there, or one lost. */
const copied = async (
  ctx: Context,
  place: Place,
  where: JudgedWhere,
): Promise<CommandResult<CopyDone>> => {
  const judging = await judgedToCopy(ctx, where);
  if (!judging.success) return judging;
  if (judging.data.is === "one") return succeeded(NOTHING_BETWEEN);
  const { judged, missing } = judging.data;
  if (missing.length > 0) return filling(ctx, place, where);
  const done = await copyBetween(ctx, {
    place,
    judged,
    sqliteAt: judged,
    hold: null,
    stillCurrent: stillCurrentBy(() => judgedToCopy(ctx, where)),
  });
  return succeeded({ ...done, made: NONE_MADE, one: false });
};

/**
 * `dalbo facts copy` (slice-002a2, Design 5; slice-003a3, Designs 5 and 6): writes every fact one
 * store holds and another doesn't, each as it is, by its content id. SQLite and the JSON store take
 * what the others hold, each fact as its own author; the running author's own Evolu database takes
 * their facts, and never another author's (devalbo, 2026-12-07: "facts copy should only write to
 * its author's DB... shared groups are for multi-user writes"), so another author's gap is left for
 * them. Nothing else is written or changed: it copies, and never patches. A store lost, or a JSON
 * store added to the config by hand, it fills, where every other command is refused; with one store
 * there's nothing to copy between (slice-003a2c, choice 9).
 */
export const copyFacts = async (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
): Promise<CommandResult<CopyDone>> => {
  const place = await placeOf(ctx, from, args);
  if (!place.success) {
    return place;
  }
  const where = await whereOf(ctx, place.data);
  try {
    return await copied(ctx, place.data, where);
  } catch (thrown) {
    return refusedBy(thrown, (error) => {
      if (error instanceof StoreMovedOn) return { success: false, error: error.refusal };
      if (error instanceof StoreUnreadable) return logUnreadable(error, where.asMe);
      return error instanceof RelaySlow ? relaySlowRefusal(error) : null;
    });
  }
};
