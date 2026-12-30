import { appIn, type OpenGroup } from "#src/node/app.ts";
import { type AnyTables, EVOLU_TABLES, type EvoluTables } from "./evoluTables.ts";
import { madeWhole } from "#src/node/madeWhole.ts";
import type { EvoluStoreGiven } from "./given.ts";
import { type EvoluDatabase, lookOver, openedAs } from "./evoluLook.ts";
import { neverTakenBy, writerOver } from "./evoluWriter.ts";
import {
  DEFAULT_LISTS,
  factId,
  type Agent,
  type DalboFacts,
  FACTS,
  type FactSchemas,
  type IdOf,
  withIds,
  type RepoLists,
  checkFacts,
  checkKept,
  type KeptOf,
  writtenOf,
  type WritesOnly,
} from "dalbo-facts";
import { EVOLU_SAYS } from "#src/faults/says.ts";
import type { WorkerWatch } from "#src/faults/workerFaults.ts";
import { groupSynced } from "#src/syncing/groupSynced.ts";

/** What an Evolu store is opened with: the fact schemas, and the tables made from them. */
export interface EvoluSchema<S extends FactSchemas<S>> {
  readonly facts: S;
  readonly tables: EvoluTables<S>;
  /** The repo's lists, checked at write alone; dalbo's defaults unless given. */
  readonly lists?: RepoLists;
  /** How the version makes a fact's id: `factId` unless given (version 1's, `v1/`). */
  readonly idOf?: IdOf;
}

/** dalbo's facts, as the Evolu store keeps them. */
export const DALBO_EVOLU: EvoluSchema<DalboFacts> = { facts: FACTS, tables: EVOLU_TABLES };

/** An author's database keeps only what they wrote. */
const checkOwn = <S extends FactSchemas<S>>(rows: readonly KeptOf<S>[], author: Agent): void => {
  const theirs = rows.find((row) => row.author !== author);
  if (theirs !== undefined) {
    // can't happen: a copy and an import give each author's database that author's rows alone
    throw new Error(
      `${theirs.fact.type} ${theirs.id.slice(0, 8)} is ${theirs.author}'s: ${author}'s Evolu database keeps only their own rows`,
    );
  }
};

/** What an author's facts are written with: those that are new, then the group synced. */
interface WritesWith<S extends FactSchemas<S>> {
  readonly writeFresh: ReturnType<typeof writerOver<S>>;
  readonly synced: ReturnType<typeof groupSynced>["synced"];
}

/** The author's store's two ways to write: facts new to it, and rows kept with the ids they have. */
const writesOf = <S extends FactSchemas<S>>(
  schema: EvoluSchema<S>,
  author: Agent,
  { writeFresh, synced }: WritesWith<S>,
): WritesOnly<S> => ({
  write: async (facts) => {
    checkFacts(schema.facts, facts, schema.lists ?? DEFAULT_LISTS);
    const byId = await withIds(facts, author, schema.idOf ?? factId);
    const added = await writeFresh(byId);
    await synced();
    return writtenOf(facts, added);
  },
  keep: async (rows) => {
    checkOwn(rows, author);
    checkKept(schema.facts, rows);
    const added = await writeFresh(new Map(rows.map(({ id, fact }) => [id, fact])));
    await synced();
    return writtenOf(rows, added);
  },
});

/** An author's app open, its database there whole and its group reached: `synced` syncs it again. */
interface ReachedApp extends OpenGroup, AsyncDisposable {
  readonly synced: ReturnType<typeof groupSynced>["synced"];
}

/** The author's app opened and its group reached. Closed, it syncs first, then ends its app, though that sync fails. */
const reachedApp = async (
  tables: AnyTables,
  options: EvoluStoreGiven,
  over: WorkerWatch["over"],
): Promise<ReachedApp> => {
  const { folder, author } = options;
  await madeWhole(tables, { folder, author }, options.running);
  await using opening = new AsyncDisposableStack();
  const made = await appIn(tables, folder, author);
  const app = opening.use(made);
  const { synced, reached } = groupSynced(app, options, over);
  await reached();
  opening.defer(async () => {
    await synced();
  });
  const opened = opening.move();
  const { evolu, group } = app;
  return { evolu, group, synced, [Symbol.asyncDispose]: () => opened.disposeAsync() };
};

/** The author's store opened, what Evolu throws thrown on as it is. */
const openedFor = async <S extends FactSchemas<S>>(
  schema: EvoluSchema<S>,
  options: EvoluStoreGiven,
  watch: WorkerWatch,
): Promise<EvoluDatabase<S>> => {
  const { author } = options;
  const tables: AnyTables = schema.tables;
  const app = await reachedApp(tables, options, watch.over);
  const { evolu, group, synced } = app;
  const writeFresh = writerOver<S>({ evolu, tables, group }, author);
  return {
    batches: "all-or-none",
    ...EVOLU_SAYS,
    neverTakes: (rows) => neverTakenBy(evolu, rows),
    ...writesOf(schema, author, { writeFresh, synced }),
    ...lookOver(schema, evolu, group),
    exclusive: (body) => body(),
    [Symbol.asyncDispose]: () => app[Symbol.asyncDispose](),
  };
};

/**
 * The facts in Evolu. Each author is an Evolu app owner with a database of their own,
 * `dalbo-db-<author>-<owner id>.db`; every fact goes into one shared owner, the machine's group,
 * which each author syncs through the relay. A fact written by two authors before they synced is
 * kept once: its id is its content, so both wrote the same row. Evolu has no migrations: it makes
 * the tables `schema.tables` names when it opens (evoluTables.ts).
 */
export const openEvoluStore = <S extends FactSchemas<S>>(
  schema: EvoluSchema<S>,
  options: EvoluStoreGiven,
): Promise<EvoluDatabase<S>> => openedAs((watch) => openedFor(schema, options, watch), options);
