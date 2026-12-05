import type { Facts, StoreChoice } from "../../src/adapters/ports.ts";
import type { Fact, FactType, Stored } from "../../src/facts/schema.ts";
import { type FactStore, withIds } from "../../src/facts/store.ts";

export interface Row {
  readonly fact: Fact;
  readonly author: string | null;
}

/** The facts among the rows that `pick` takes, as a store lists them: with their id and author. */
const listed = <B>(
  rows: Map<string, Row>,
  pick: (fact: Fact) => B | undefined,
): Promise<(B & { readonly id: string; readonly author: string | null })[]> =>
  Promise.resolve(
    [...rows].flatMap(([id, { fact, author }]) => {
      const body = pick(fact);
      return body === undefined ? [] : [{ ...body, id, author }];
    }),
  );

/** A fact's fields, without its type. */
const fieldsOf = <F extends Fact>({ type: _type, ...body }: F): Omit<F, "type"> => body;

/** Each type's facts among the rows, as a store lists them: fields without the type, id, author. */
const listersOver = (
  rows: Map<string, Row>,
): { readonly [T in FactType]: () => Promise<Stored<T>[]> } => ({
  runStarted: () =>
    listed(rows, (fact) => (fact.type === "runStarted" ? fieldsOf(fact) : undefined)),
  runEnded: () => listed(rows, (fact) => (fact.type === "runEnded" ? fieldsOf(fact) : undefined)),
  taskRun: () => listed(rows, (fact) => (fact.type === "taskRun" ? fieldsOf(fact) : undefined)),
  taskCount: () => listed(rows, (fact) => (fact.type === "taskCount" ? fieldsOf(fact) : undefined)),
  smell: () => listed(rows, (fact) => (fact.type === "smell" ? fieldsOf(fact) : undefined)),
  slice: () => listed(rows, (fact) => (fact.type === "slice" ? fieldsOf(fact) : undefined)),
  sliceUpdate: () =>
    listed(rows, (fact) => (fact.type === "sliceUpdate" ? fieldsOf(fact) : undefined)),
  sliceLink: () => listed(rows, (fact) => (fact.type === "sliceLink" ? fieldsOf(fact) : undefined)),
  roadmapPlaced: () =>
    listed(rows, (fact) => (fact.type === "roadmapPlaced" ? fieldsOf(fact) : undefined)),
  agentState: () =>
    listed(rows, (fact) => (fact.type === "agentState" ? fieldsOf(fact) : undefined)),
  area: () => listed(rows, (fact) => (fact.type === "area" ? fieldsOf(fact) : undefined)),
  profile: () => listed(rows, (fact) => (fact.type === "profile" ? fieldsOf(fact) : undefined)),
  role: () => listed(rows, (fact) => (fact.type === "role" ? fieldsOf(fact) : undefined)),
  handOff: () => listed(rows, (fact) => (fact.type === "handOff" ? fieldsOf(fact) : undefined)),
  verdict: () => listed(rows, (fact) => (fact.type === "verdict" ? fieldsOf(fact) : undefined)),
  message: () => listed(rows, (fact) => (fact.type === "message" ? fieldsOf(fact) : undefined)),
  ack: () => listed(rows, (fact) => (fact.type === "ack" ? fieldsOf(fact) : undefined)),
  belief: () => listed(rows, (fact) => (fact.type === "belief" ? fieldsOf(fact) : undefined)),
  resource: () => listed(rows, (fact) => (fact.type === "resource" ? fieldsOf(fact) : undefined)),
  claim: () => listed(rows, (fact) => (fact.type === "claim" ? fieldsOf(fact) : undefined)),
  waiting: () => listed(rows, (fact) => (fact.type === "waiting" ? fieldsOf(fact) : undefined)),
  release: () => listed(rows, (fact) => (fact.type === "release" ? fieldsOf(fact) : undefined)),
  renewal: () => listed(rows, (fact) => (fact.type === "renewal" ? fieldsOf(fact) : undefined)),
  mergeAttempt: () =>
    listed(rows, (fact) => (fact.type === "mergeAttempt" ? fieldsOf(fact) : undefined)),
  mergeStage: () =>
    listed(rows, (fact) => (fact.type === "mergeStage" ? fieldsOf(fact) : undefined)),
  mergeEnded: () =>
    listed(rows, (fact) => (fact.type === "mergeEnded" ? fieldsOf(fact) : undefined)),
  mergeLanded: () =>
    listed(rows, (fact) => (fact.type === "mergeLanded" ? fieldsOf(fact) : undefined)),
});

/** Each rows map's lock: the end of the last exclusive body queued on it. */
const locks = new WeakMap<Map<string, Row>, Promise<unknown>>();

/** A FactStore in memory, over rows shared by everything opened on the same `rows`. */
export const memoryStore = (rows: Map<string, Row>, author: string | null): FactStore => ({
  exclusive: (body) => {
    const turn = (locks.get(rows) ?? Promise.resolve()).then(body);
    locks.set(
      rows,
      turn.then(
        () => null,
        () => null,
      ),
    );
    return turn;
  },
  write: (facts) => {
    const fresh = [...withIds(facts)].filter(([id]) => !rows.has(id));
    for (const [id, fact] of fresh) {
      rows.set(id, { fact, author });
    }
    return Promise.resolve({ written: fresh.length, skipped: facts.length - fresh.length });
  },
  list: (type) => listersOver(rows)[type](),
  close: () => Promise.resolve(),
});

export interface FakeFacts {
  readonly facts: Facts;
  /** Each store's rows, by the folder it was opened in and its kind. */
  readonly stores: Map<string, Map<string, Row>>;
  /** Every open, in order. */
  readonly opened: { readonly dir: string; readonly choice: StoreChoice }[];
  /** Every relay served: its folder and port. */
  readonly relays: { readonly dir: string; readonly port: number }[];
}

/** dalbo's facts in memory; a relay "serves" at once and stops at once. */
export const fakeFacts = (): FakeFacts => {
  const stores = new Map<string, Map<string, Row>>();
  const opened: FakeFacts["opened"] = [];
  const relays: FakeFacts["relays"] = [];
  const facts: Facts = {
    open: (dir, choice) => {
      opened.push({ dir, choice });
      const key = `${dir}#${choice.kind}`;
      const rows = stores.get(key) ?? new Map<string, Row>();
      stores.set(key, rows);
      return Promise.resolve(memoryStore(rows, choice.author));
    },
    serveRelay: (dir, port, started) => {
      relays.push({ dir, port });
      started(`ws://localhost:${String(port)}/`);
      return Promise.resolve();
    },
  };
  return { facts, stores, opened, relays };
};
