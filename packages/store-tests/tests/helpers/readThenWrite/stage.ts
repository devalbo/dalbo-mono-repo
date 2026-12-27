import {
  type Agent,
  agentSchema,
  type DalboFacts,
  filePathSchema,
  type LockWait,
  type Readings,
  TEN_SECONDS,
} from "dalbo-facts";
import { type RealStore, type SharedStorage, waitOf } from "dalbo-facts/shared-test";
import { commanded } from "#tests/helpers/readThenWrite/commanded.ts";
import type { Opened } from "#tests/helpers/readThenWrite/numbered.ts";
import { type Other, otherIn } from "#tests/helpers/readThenWrite/other.ts";
import { openIn } from "#tests/helpers/realStores.ts";
import { storageIn } from "#tests/helpers/freshStorage.ts";
import { tempFolder } from "dalbo-vitest-preset";

export const AGENT_A: Agent = agentSchema.parse("agent-a");
export const AGENT_B: Agent = agentSchema.parse("agent-b");

/** Where a refusal is wanted: the lock is held for as long as the test says, so it always outlasts this. */
export const SHORT: LockWait = waitOf(60);

/** One store on disk, one dalbo of this test's own with it open, and as many others as it asks for, all gone once it's disposed. */
export interface Stage extends AsyncDisposable {
  /** With the parts its two calls are made of, so a test can make them over it. */
  readonly store: Opened & Readings<DalboFacts>;
  readonly other: (lockWait: LockWait) => Promise<Other>;
  readonly refusing: SharedStorage["refusing"];
  /** One of its stores opened by itself, so a row can be put in that one and in no other. */
  readonly alone: (store: RealStore, author: Agent) => Promise<Opened>;
}

/** Every kind of store there is, each case holding on each. */
export const REAL_STORES: readonly RealStore[] = [
  "sqlite",
  "jsonl-fs",
  "evolu",
  "sqlite and jsonl-fs",
  "sqlite and evolu",
  "evolu and jsonl-fs",
  "all three",
];

export const staged = async (kind: RealStore): Promise<Stage> => {
  const top = filePathSchema.parse(tempFolder("dalbo-read-write-"));
  const storage = await storageIn(top, kind);
  const starts = otherIn(top, kind);
  const closing = new AsyncDisposableStack();
  const opened = await openIn(top, kind)(AGENT_A, TEN_SECONDS);
  const store = commanded(closing.use(opened));
  return {
    store,
    other: async (lockWait) => {
      const other = await starts(AGENT_B, lockWait);
      return closing.use(other);
    },
    refusing: storage.refusing,
    alone: async (one, author) => {
      const only = await openIn(top, one)(author, TEN_SECONDS);
      return commanded(closing.use(only));
    },
    [Symbol.asyncDispose]: () => closing.disposeAsync(),
  };
};
