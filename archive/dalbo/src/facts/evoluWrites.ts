import { FiniteNumber, NonNegativeInt, PositiveInt, type SharedOwner } from "@evolu/common";
import { type FactsEvolu, Schema } from "./evoluTables.ts";
import {
  COORD_TYPES,
  type CoordType,
  type Fact,
  type FactOf,
  MERGE_TYPES,
  type MergeType,
  SLOT_TYPES,
  type SlotType,
} from "./schema.ts";
import type { Settles } from "./waitFor.ts";

/** Evolu's non-negative integer, for the counts its tables hold. */
const count = NonNegativeInt;

/** Where an upsert goes, and who it's by: what every fact type's upsert needs. */
interface Upsert {
  readonly evolu: FactsEvolu;
  readonly owner: SharedOwner;
  readonly id: string;
  readonly by: string;
  readonly settled: Settles;
}

const upsertRunStarted = (
  to: Upsert,
  { type: _type, pid, force, ...body }: FactOf<"runStarted">,
) => {
  to.evolu.upsert(
    "runStarted",
    {
      ...body,
      id: Schema.runStarted.id.orThrow(to.id),
      author: to.by,
      pid: count.orThrow(pid),
      force: force ? 1 : 0,
    },
    { owner: to.owner, ...to.settled },
  );
};

const upsertRunEnded = (
  to: Upsert,
  { type: _type, tasks, cached, savedMs, ...body }: FactOf<"runEnded">,
) => {
  to.evolu.upsert(
    "runEnded",
    {
      ...body,
      id: Schema.runEnded.id.orThrow(to.id),
      author: to.by,
      tasks: count.orThrow(tasks),
      cached: count.orThrow(cached),
      savedMs: savedMs === null ? null : count.orThrow(savedMs),
    },
    { owner: to.owner, ...to.settled },
  );
};

const upsertTaskRun = (
  to: Upsert,
  { type: _type, cached, ms, exceptions, realMs, ...body }: FactOf<"taskRun">,
) => {
  to.evolu.upsert(
    "taskRun",
    {
      ...body,
      id: Schema.taskRun.id.orThrow(to.id),
      author: to.by,
      cached: cached ? 1 : 0,
      ms: count.orThrow(ms),
      exceptions: exceptions === null ? null : count.orThrow(exceptions),
      realMs: realMs === null ? null : count.orThrow(realMs),
    },
    { owner: to.owner, ...to.settled },
  );
};

const upsertTaskCount = (to: Upsert, { type: _type, value, ...body }: FactOf<"taskCount">) => {
  to.evolu.upsert(
    "taskCount",
    {
      ...body,
      id: Schema.taskCount.id.orThrow(to.id),
      author: to.by,
      value: FiniteNumber.orThrow(value),
    },
    { owner: to.owner, ...to.settled },
  );
};

/** A count, or null, as Evolu's non-negative integer. */
const countOrNull = (n: number | null) => (n === null ? null : count.orThrow(n));

const upsertSmell = (
  to: Upsert,
  { type: _type, line, column, value, ...body }: FactOf<"smell">,
) => {
  to.evolu.upsert(
    "smell",
    {
      ...body,
      id: Schema.smell.id.orThrow(to.id),
      author: to.by,
      line: countOrNull(line),
      column: countOrNull(column),
      value: countOrNull(value),
    },
    { owner: to.owner, ...to.settled },
  );
};

/** Puts one coordination fact into the group: all text, so its fields go in as they are. */
const upsertCoord = (to: Upsert, fact: FactOf<CoordType>) => {
  const { type, ...body } = fact;
  to.evolu.upsert(
    type,
    { ...body, id: Schema[type].id.orThrow(to.id), author: to.by },
    { owner: to.owner, ...to.settled },
  );
};

/** Puts a slot fact into the group: text, but for its counts, which go in as Evolu's integers. */
const upsertSlot = (to: Upsert, fact: FactOf<SlotType>) => {
  const options = { owner: to.owner, ...to.settled };
  const signed = { id: to.id, author: to.by };
  switch (fact.type) {
    case "resource": {
      const { type, slots, ...body } = fact;
      const row = { ...body, ...signed, id: Schema[type].id.orThrow(to.id) };
      to.evolu.upsert(type, { ...row, slots: PositiveInt.orThrow(slots) }, options);
      return;
    }
    case "claim":
    case "waiting": {
      const { type, pid, ...body } = fact;
      const row = { ...body, ...signed, id: Schema[type].id.orThrow(to.id) };
      to.evolu.upsert(type, { ...row, pid: countOrNull(pid) }, options);
      return;
    }
    case "release":
    case "renewal": {
      const { type, ...body } = fact;
      to.evolu.upsert(type, { ...body, ...signed, id: Schema[type].id.orThrow(to.id) }, options);
    }
  }
};

/** Puts a merge fact into the group: text, but for an attempt's number, an Evolu integer. */
const upsertMerge = (to: Upsert, fact: FactOf<MergeType>) => {
  const options = { owner: to.owner, ...to.settled };
  if (fact.type === "mergeAttempt") {
    const { type, attempt, ...body } = fact;
    const row = { ...body, id: Schema[type].id.orThrow(to.id), author: to.by };
    to.evolu.upsert(
      type,
      { ...row, attempt: attempt === null ? null : PositiveInt.orThrow(attempt) },
      options,
    );
    return;
  }
  const { type, ...body } = fact;
  to.evolu.upsert(type, { ...body, id: Schema[type].id.orThrow(to.id), author: to.by }, options);
};

/** Puts one fact into the group, as `to.by`. */
/** The coordination, slot and merge facts' types: each goes to the table of its name. */
const TEAMWORK: ReadonlySet<string> = new Set([...COORD_TYPES, ...SLOT_TYPES, ...MERGE_TYPES]);

type TeamworkFact = Extract<Fact, { type: CoordType | SlotType | MergeType }>;

const isTeamwork = (fact: Fact): fact is TeamworkFact => TEAMWORK.has(fact.type);

export const upsertFact = (to: Upsert, fact: Fact): void => {
  if (isTeamwork(fact)) {
    upsertTeamwork(to, fact);
    return;
  }
  switch (fact.type) {
    case "runStarted": {
      upsertRunStarted(to, fact);
      return;
    }
    case "runEnded": {
      upsertRunEnded(to, fact);
      return;
    }
    case "taskRun": {
      upsertTaskRun(to, fact);
      return;
    }
    case "taskCount": {
      upsertTaskCount(to, fact);
      return;
    }
    case "smell": {
      upsertSmell(to, fact);
    }
  }
};

/** The coordination, slot and merge facts: each type a table of the same name. */
const upsertTeamwork = (to: Upsert, fact: TeamworkFact): void => {
  switch (fact.type) {
    case "slice":
    case "sliceUpdate":
    case "sliceLink":
    case "roadmapPlaced":
    case "agentState":
    case "area":
    case "profile":
    case "role":
    case "handOff":
    case "verdict":
    case "message":
    case "ack":
    case "belief": {
      upsertCoord(to, fact);
      return;
    }
    case "resource":
    case "claim":
    case "waiting":
    case "release":
    case "renewal": {
      upsertSlot(to, fact);
      return;
    }
    case "mergeAttempt":
    case "mergeStage":
    case "mergeEnded":
    case "mergeLanded": {
      upsertMerge(to, fact);
    }
  }
};
