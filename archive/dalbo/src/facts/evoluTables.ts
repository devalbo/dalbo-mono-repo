import {
  createQueryBuilder,
  type Evolu,
  FiniteNumber,
  id,
  NonNegativeInt,
  PositiveInt,
  nullOr,
  type SharedOwner,
} from "@evolu/common";
import { z } from "zod";
import {
  type CoordType,
  type MergeType,
  FACT_SCHEMAS,
  FACT_TYPES,
  type FactType,
  type SlotType,
  type Stored,
} from "./schema.ts";
import { COORD_SCHEMAS } from "./coordSchema.ts";
import { MERGE_SCHEMAS } from "./mergeSchema.ts";
import { SLOT_SCHEMAS } from "./slotSchema.ts";

/**
 * Evolu's tables: each fact type's fields from its Zod schema (Evolu takes Standard Schema
 * columns), except where SQLite needs Evolu's own types: numbers as finite numbers, a boolean as
 * 0/1. Plus Evolu's id and the author.
 */
const author = z.string().min(1).nullable();
const count = NonNegativeInt;
const bit = z.union([z.literal(0), z.literal(1)]);
export const Schema = {
  runStarted: {
    ...FACT_SCHEMAS.runStarted.shape,
    id: id("RunStarted"),
    author,
    pid: count,
    force: bit,
  },
  runEnded: {
    ...FACT_SCHEMAS.runEnded.shape,
    id: id("RunEnded"),
    author,
    tasks: count,
    cached: count,
    savedMs: nullOr(count),
  },
  taskRun: {
    ...FACT_SCHEMAS.taskRun.shape,
    id: id("TaskRun"),
    author,
    ms: count,
    cached: bit,
    exceptions: nullOr(count),
    realMs: nullOr(count),
  },
  taskCount: { ...FACT_SCHEMAS.taskCount.shape, id: id("TaskCount"), author, value: FiniteNumber },
  smell: {
    ...FACT_SCHEMAS.smell.shape,
    id: id("Smell"),
    author,
    line: nullOr(count),
    column: nullOr(count),
    value: nullOr(count),
  },
  // The coordination facts are all text, so their Zod fields serve as they are.
  slice: { ...COORD_SCHEMAS.slice.shape, id: id("Slice"), author },
  sliceUpdate: { ...COORD_SCHEMAS.sliceUpdate.shape, id: id("SliceUpdate"), author },
  sliceLink: { ...COORD_SCHEMAS.sliceLink.shape, id: id("SliceLink"), author },
  roadmapPlaced: { ...COORD_SCHEMAS.roadmapPlaced.shape, id: id("RoadmapPlaced"), author },
  agentState: { ...COORD_SCHEMAS.agentState.shape, id: id("AgentState"), author },
  area: { ...COORD_SCHEMAS.area.shape, id: id("Area"), author },
  profile: { ...COORD_SCHEMAS.profile.shape, id: id("Profile"), author },
  role: { ...COORD_SCHEMAS.role.shape, id: id("Role"), author },
  handOff: { ...COORD_SCHEMAS.handOff.shape, id: id("HandOff"), author },
  verdict: { ...COORD_SCHEMAS.verdict.shape, id: id("Verdict"), author },
  message: { ...COORD_SCHEMAS.message.shape, id: id("Message"), author },
  ack: { ...COORD_SCHEMAS.ack.shape, id: id("Ack"), author },
  belief: { ...COORD_SCHEMAS.belief.shape, id: id("Belief"), author },
  resource: { ...SLOT_SCHEMAS.resource.shape, id: id("Resource"), author, slots: PositiveInt },
  claim: { ...SLOT_SCHEMAS.claim.shape, id: id("Claim"), author, pid: nullOr(count) },
  waiting: { ...SLOT_SCHEMAS.waiting.shape, id: id("Waiting"), author, pid: nullOr(count) },
  release: { ...SLOT_SCHEMAS.release.shape, id: id("Release"), author },
  renewal: { ...SLOT_SCHEMAS.renewal.shape, id: id("Renewal"), author },
  mergeAttempt: {
    ...MERGE_SCHEMAS.mergeAttempt.shape,
    id: id("MergeAttempt"),
    author,
    attempt: nullOr(PositiveInt),
  },
  mergeStage: { ...MERGE_SCHEMAS.mergeStage.shape, id: id("MergeStage"), author },
  mergeEnded: { ...MERGE_SCHEMAS.mergeEnded.shape, id: id("MergeEnded"), author },
  mergeLanded: { ...MERGE_SCHEMAS.mergeLanded.shape, id: id("MergeLanded"), author },
};
const createQuery = createQueryBuilder(Schema);
export type FactsEvolu = Evolu<typeof Schema>;

const listRunStarted = async (evolu: FactsEvolu, group: SharedOwner) =>
  (
    await evolu.loadQuery(
      createQuery((db) =>
        db
          .selectFrom("runStarted")
          .select(["id", "author", ...FACT_SCHEMAS.runStarted.keyof().options])
          .where("ownerId", "=", group.id)
          .where("isDeleted", "is not", 1),
      ),
    )
  ).map(({ id: rowId, author: by, force, ...body }) => ({
    ...FACT_SCHEMAS.runStarted.parse({ ...body, force: force === 1 }),
    id: rowId,
    author: by,
  }));

const listRunEnded = async (evolu: FactsEvolu, group: SharedOwner) =>
  (
    await evolu.loadQuery(
      createQuery((db) =>
        db
          .selectFrom("runEnded")
          .select(["id", "author", ...FACT_SCHEMAS.runEnded.keyof().options])
          .where("ownerId", "=", group.id)
          .where("isDeleted", "is not", 1),
      ),
    )
  ).map(({ id: rowId, author: by, ...body }) => ({
    ...FACT_SCHEMAS.runEnded.parse(body),
    id: rowId,
    author: by,
  }));

const listTaskRun = async (evolu: FactsEvolu, group: SharedOwner) =>
  (
    await evolu.loadQuery(
      createQuery((db) =>
        db
          .selectFrom("taskRun")
          .select(["id", "author", ...FACT_SCHEMAS.taskRun.keyof().options])
          .where("ownerId", "=", group.id)
          .where("isDeleted", "is not", 1),
      ),
    )
  ).map(({ id: rowId, author: by, cached, ...body }) => ({
    ...FACT_SCHEMAS.taskRun.parse({ ...body, cached: cached === 1 }),
    id: rowId,
    author: by,
  }));

const listTaskCount = async (evolu: FactsEvolu, group: SharedOwner) =>
  (
    await evolu.loadQuery(
      createQuery((db) =>
        db
          .selectFrom("taskCount")
          .select(["id", "author", ...FACT_SCHEMAS.taskCount.keyof().options])
          .where("ownerId", "=", group.id)
          .where("isDeleted", "is not", 1),
      ),
    )
  ).map(({ id: rowId, author: by, ...body }) => ({
    ...FACT_SCHEMAS.taskCount.parse(body),
    id: rowId,
    author: by,
  }));

const listSmell = async (evolu: FactsEvolu, group: SharedOwner) =>
  (
    await evolu.loadQuery(
      createQuery((db) =>
        db
          .selectFrom("smell")
          .select(["id", "author", ...FACT_SCHEMAS.smell.keyof().options])
          .where("ownerId", "=", group.id)
          .where("isDeleted", "is not", 1),
      ),
    )
  ).map(({ id: rowId, author: by, ...body }) => ({
    ...FACT_SCHEMAS.smell.parse(body),
    id: rowId,
    author: by,
  }));

/**
 * Every coordination fact of one type in the group. They're all text, so one reader serves them:
 * Evolu's own columns (created, updated, owner) are dropped, and the fact's schema checks the rest.
 */
const listCoord = async <S extends z.ZodRawShape>(
  evolu: FactsEvolu,
  group: SharedOwner,
  table: CoordType | SlotType | MergeType,
  shape: S,
) => {
  const rows = await evolu.loadQuery(
    createQuery((db) =>
      db
        .selectFrom(table)
        .selectAll()
        .where("ownerId", "=", group.id)
        .where("isDeleted", "is not", 1),
    ),
  );
  const stored = z.object({ ...shape, id: z.string(), author });
  return rows.map((row) => stored.parse(row));
};

/** Every fact of each type in the group; Evolu reads every column as nullable, so the schema rules. */
export const listersOf = (
  evolu: FactsEvolu,
  group: SharedOwner,
): { readonly [T in FactType]: () => Promise<Stored<T>[]> } => ({
  runStarted: () => listRunStarted(evolu, group),
  runEnded: () => listRunEnded(evolu, group),
  taskRun: () => listTaskRun(evolu, group),
  taskCount: () => listTaskCount(evolu, group),
  smell: () => listSmell(evolu, group),
  slice: () => listCoord(evolu, group, "slice", COORD_SCHEMAS.slice.shape),
  sliceUpdate: () => listCoord(evolu, group, "sliceUpdate", COORD_SCHEMAS.sliceUpdate.shape),
  sliceLink: () => listCoord(evolu, group, "sliceLink", COORD_SCHEMAS.sliceLink.shape),
  roadmapPlaced: () => listCoord(evolu, group, "roadmapPlaced", COORD_SCHEMAS.roadmapPlaced.shape),
  agentState: () => listCoord(evolu, group, "agentState", COORD_SCHEMAS.agentState.shape),
  area: () => listCoord(evolu, group, "area", COORD_SCHEMAS.area.shape),
  profile: () => listCoord(evolu, group, "profile", COORD_SCHEMAS.profile.shape),
  role: () => listCoord(evolu, group, "role", COORD_SCHEMAS.role.shape),
  handOff: () => listCoord(evolu, group, "handOff", COORD_SCHEMAS.handOff.shape),
  verdict: () => listCoord(evolu, group, "verdict", COORD_SCHEMAS.verdict.shape),
  message: () => listCoord(evolu, group, "message", COORD_SCHEMAS.message.shape),
  ack: () => listCoord(evolu, group, "ack", COORD_SCHEMAS.ack.shape),
  belief: () => listCoord(evolu, group, "belief", COORD_SCHEMAS.belief.shape),
  resource: () => listCoord(evolu, group, "resource", SLOT_SCHEMAS.resource.shape),
  claim: () => listCoord(evolu, group, "claim", SLOT_SCHEMAS.claim.shape),
  waiting: () => listCoord(evolu, group, "waiting", SLOT_SCHEMAS.waiting.shape),
  release: () => listCoord(evolu, group, "release", SLOT_SCHEMAS.release.shape),
  renewal: () => listCoord(evolu, group, "renewal", SLOT_SCHEMAS.renewal.shape),
  mergeAttempt: () => listCoord(evolu, group, "mergeAttempt", MERGE_SCHEMAS.mergeAttempt.shape),
  mergeStage: () => listCoord(evolu, group, "mergeStage", MERGE_SCHEMAS.mergeStage.shape),
  mergeEnded: () => listCoord(evolu, group, "mergeEnded", MERGE_SCHEMAS.mergeEnded.shape),
  mergeLanded: () => listCoord(evolu, group, "mergeLanded", MERGE_SCHEMAS.mergeLanded.shape),
});

/** The ids among these that the group holds in one fact type's table. */
const heldIn = (
  evolu: FactsEvolu,
  group: SharedOwner,
  table: FactType,
  ids: readonly string[],
): Promise<readonly { readonly id: string }[]> =>
  evolu.loadQuery(
    createQuery((db) =>
      db
        .selectFrom(table)
        .select("id")
        .where("ownerId", "=", group.id)
        .where(
          "id",
          "in",
          ids.map((raw) => Schema[table].id.orThrow(raw)),
        ),
    ),
  );

/** The ids among these that the group already holds, looked for in each fact type's table. */
export const heldIds = async (
  evolu: FactsEvolu,
  group: SharedOwner,
  ids: readonly string[],
): Promise<ReadonlySet<string>> => {
  const held = await Promise.all(FACT_TYPES.map((table) => heldIn(evolu, group, table, ids)));
  return new Set(held.flat().map((row) => row.id));
};
