import { z } from "zod";
import type { Context, FilePath } from "../adapters/ports.ts";
import {
  type DalboFacts,
  FACTS,
  type FactId,
  type FactOf,
  type FactType,
  type FactTypeName,
  factTypeNameSchema,
  type StoredOf,
} from "../facts/schema.ts";
import type { Agent, SliceId } from "../facts/sliceSchema.ts";
import type { FactStore } from "../facts/store.ts";
import { type CommandResult, succeeded } from "./result.ts";
import { type JudgedWhere, judgedToCopy, lockedRefusal } from "./store/judged.ts";
import { type Place, placeOf, using, whereOf, type WriteArgs } from "./storeAccess.ts";
import type { JudgedStore } from "../facts/layout/version.ts";

/** Any of dalbo's facts, by its type: a stored row's fields made a fact again, to copy it. */
export const ANY_FACT = z.discriminatedUnion("type", [
  FACTS.slice.extend({ type: z.literal("slice") }),
  FACTS.sliceUpdate.extend({ type: z.literal("sliceUpdate") }),
  FACTS.sliceStarted.extend({ type: z.literal("sliceStarted") }),
]) satisfies z.ZodType<FactOf<DalboFacts>>;

/** dalbo's fact types, from its schema. */
export const FACT_TYPES: readonly FactType<DalboFacts>[] = Object.keys(FACTS).filter(
  (name): name is FactType<DalboFacts> => name in FACTS,
);

/** A fact as one store or another holds it: its type, its row, and the fact again. */
interface Held {
  readonly type: FactTypeName;
  readonly id: FactId;
  readonly slice: SliceId;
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
          slice: row.slice,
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
  readonly to: "sqlite" | "evolu";
}

/** A fact left: where it's missing, and so what it needs. */
export interface Left extends Held {
  readonly missingFrom: "sqlite" | "evolu";
}

/**
 * What `facts copy` did: each fact copied, and each it left: another author's for them to copy,
 * and one with no author, which no store takes as anyone's.
 */
export interface CopyDone {
  readonly copied: readonly Copied[];
  readonly left: readonly Left[];
  /** Whether a lost SQLite file was made again, filled from the others (choice 9). */
  readonly filled: boolean;
  /** With one store there's nothing to copy between, and nothing is looked at (choice 9). */
  readonly one: boolean;
}

const NOTHING_BETWEEN: CopyDone = { copied: [], left: [], filled: false, one: true };

/** Facts written to SQLite as each one's own author, so each keeps who wrote it. */
const intoSqlite = async (
  open: (author: Agent) => Promise<FactStore<DalboFacts>>,
  facts: readonly (Held & { readonly author: Agent })[],
): Promise<void> => {
  for (const author of new Set(facts.map((each) => each.author))) {
    await using(await open(author), (store) =>
      store.write(facts.filter((each) => each.author === author).map((each) => each.fact)),
    );
  }
};

/** A fact that says who wrote it. */
const signed = (held: Held): held is Held & { readonly author: Agent } => held.author !== null;

/** Each fact once, by its id. */
const once = (held: readonly Held[]): readonly Held[] => [
  ...new Map(held.map((each) => [each.id, each])).values(),
];

/** The ids among these. */
const idsOf = (held: readonly Held[]): ReadonlySet<FactId> => new Set(held.map((each) => each.id));

/**
 * Every fact one side holds and the other doesn't, copied: SQLite's facts into `sqliteAt` (the
 * folder's, or a lost file's being filled), Evolu's in the folder.
 */
const copyBetween = async (
  ctx: Context,
  { me, relay }: Place,
  sqliteAt: JudgedStore,
  judged: JudgedStore,
): Promise<CopyDone> => {
  const open = (kind: "sqlite" | "evolu" | "reader", author: Agent) =>
    ctx.facts.open(kind === "sqlite" ? sqliteAt : judged, { kind, author, relay });
  const inSqlite = await using(await open("sqlite", me), heldIn);
  const others = (await ctx.facts.authorsIn(judged)).filter((each) => each !== me);
  const inOthers = await Promise.all(
    others.map(async (each) => using(await open("reader", each), heldIn)),
  );
  return using(await open("evolu", me), async (own) => {
    const inEvolu = once([...(await heldIn(own)), ...inOthers.flat()]);
    const [sqliteIds, evoluIds] = [idsOf(inSqlite), idsOf(inEvolu)];
    const missingInSqlite = inEvolu.filter((each) => !sqliteIds.has(each.id));
    // Never signed as the runner (cl-rp1's finding 8 on slice-002a, devalbo: "let's compare for
    // now"): a fact with no author is left, said, for the store to be started again.
    const toSqlite = missingInSqlite.filter((each) => signed(each));
    const missingInEvolu = inSqlite.filter((each) => !evoluIds.has(each.id));
    const mine = missingInEvolu.filter((each) => each.author === me);
    await intoSqlite((author) => open("sqlite", author), toSqlite);
    await own.write(mine.map((each) => each.fact));
    return {
      copied: [
        ...toSqlite.map((held) => ({ held, to: "sqlite" as const })),
        ...mine.map((held) => ({ held, to: "evolu" as const })),
      ],
      left: [
        ...missingInSqlite
          .filter((each) => !signed(each))
          .map((each) => ({ ...each, missingFrom: "sqlite" as const })),
        ...missingInEvolu
          .filter((each) => each.author !== me)
          .map((each) => ({ ...each, missingFrom: "evolu" as const })),
      ],
      filled: false,
      one: false,
    };
  });
};

/**
 * A store lost, filled under the lock (choice 9), the folder looked at again once it's held, as
 * another copy may have filled it: SQLite's file filled apart and put in its place once whole;
 * Evolu's folder made again as its author's database opens.
 */
const filling = async (
  ctx: Context,
  place: Place,
  where: JudgedWhere,
): Promise<CommandResult<CopyDone>> => {
  const held = await ctx.facts.holdingLock(where.folder, async () => {
    const again = await judgedToCopy(ctx, where);
    if (!again.success) return again;
    if (again.data.is === "one") return succeeded(NOTHING_BETWEEN);
    const { judged } = again.data;
    if (again.data.is === "judged" || !again.data.sqlite) {
      return succeeded(await copyBetween(ctx, place, judged, judged));
    }
    const fill = await ctx.facts.fillSqlite(where.folder);
    const done = await copyBetween(ctx, place, fill.store, judged);
    await fill.done();
    return succeeded({ ...done, filled: true });
  });
  return held.held ? held.value : lockedRefusal(where.folder);
};

/**
 * `dalbo facts copy` (slice-002a2, Design 5): writes every fact one side holds and the other
 * doesn't, each as it is, by its content id. SQLite takes what the Evolu databases hold, each fact
 * as its own author; the running author's own Evolu database takes their facts from SQLite, and
 * never another author's (devalbo, 2026-12-07: "facts copy should only write to its author's DB...
 * shared groups are for multi-user writes"), so another author's gap is left for them. Nothing else
 * is written or changed: it copies, and never patches. A store lost it fills, where every other
 * command is refused; with one store there's nothing to copy between (slice-003a2c, choice 9).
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
  const judging = await judgedToCopy(ctx, where);
  if (!judging.success) return judging;
  if (judging.data.is === "one") return succeeded(NOTHING_BETWEEN);
  return judging.data.is === "judged"
    ? succeeded(await copyBetween(ctx, place.data, judging.data.judged, judging.data.judged))
    : filling(ctx, place.data, where);
};
