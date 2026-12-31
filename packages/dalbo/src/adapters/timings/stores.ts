import { type DalboFacts, type FactStore, JSONL_FS, type Readings } from "dalbo-facts";
import type { PagesStore } from "#src/facts/layout/keeping.ts";
import type { SqliteStore } from "dalbo-store-sqlite";
import { pagesOpenedBy } from "#src/adapters/opening/pagesOpened.ts";
import type { Facts, FactsApart } from "#src/adapters/folderPorts.ts";
import type { Steps } from "./steps.ts";
import type { LabelGiven } from "./totals.ts";

/** What each store does, timed (slice-002a1, Design 1): each wrapped where it's opened, so no command changes. */

/** What a store reads at one moment, and what it's asked under the lock (slice-033c), timed by `time`. */
const readingsOf = (
  kind: LabelGiven,
  inner: Readings<DalboFacts>,
  { time }: Steps,
): Readings<DalboFacts> => ({
  readTogether: (kinds) => time(`${kind} readTogether`, () => inner.readTogether(kinds)),
  addedSince: (type, known) =>
    time(`${kind} addedSince ${type}`, () => inner.addedSince(type, known)),
  // Its wait is the lock's, timed there.
  writeUnderWayEnds: () => inner.writeUnderWayEnds(),
});

/** What the JSON store does under its lock, timed; the lock's own wait is in none of its writes. */
const heldByJson = (
  inner: PagesStore,
  { time, timeOver, within }: Steps,
): Pick<PagesStore, "write" | "keep" | "writeHeld" | "keepHeld" | "staging" | "everyPage"> => ({
  // Alone, its pages are written before either ends (slice-033d3).
  write: (facts) => {
    const what = `${JSONL_FS} write`;
    return timeOver(what, facts, () => within(what, () => inner.write(facts)));
  },
  keep: (rows) => {
    const what = `${JSONL_FS} keep`;
    return timeOver(what, rows, () => within(what, () => inner.keep(rows)));
  },
  writeHeld: (facts, hold) =>
    timeOver(`${JSONL_FS} writeHeld`, facts, () => inner.writeHeld(facts, hold)),
  keepHeld: (rows, hold) =>
    timeOver(`${JSONL_FS} keepHeld`, rows, () => inner.keepHeld(rows, hold)),
  staging: (body) => {
    const what = `${JSONL_FS} staging`;
    return time(what, () => inner.staging((staged) => within(what, () => body(staged))));
  },
  everyPage: (check) => {
    const what = `${JSONL_FS} everyPage`;
    return time(what, () => within(what, () => inner.everyPage(check)));
  },
});

/** SQLite's part of parity, beyond what every store has. */
const heldBySqlite = (
  inner: SqliteStore<DalboFacts>,
  { timeOver, within }: Steps,
): Pick<SqliteStore<DalboFacts>, "writeHeld" | "keepHeld" | "rewrite"> => ({
  writeHeld: (facts, then) => {
    const what = "sqlite writeHeld";
    return timeOver(what, facts, () => inner.writeHeld(facts, () => within(what, then)));
  },
  keepHeld: (rows, then) => {
    const what = "sqlite keepHeld";
    return timeOver(what, rows, () => inner.keepHeld(rows, () => within(what, then)));
  },
  rewrite: (gone, rows) => timeOver("sqlite rewrite", rows, () => inner.rewrite(gone, rows)),
});

/** What every store does, timed under its own name. */
const storeOf = (
  kind: LabelGiven,
  inner: FactStore<DalboFacts>,
  { time, timeOver }: Steps,
): FactStore<DalboFacts> => ({
  batches: inner.batches,
  write: (facts) => timeOver(`${kind} write`, facts, () => inner.write(facts)),
  keep: (rows) => timeOver(`${kind} keep`, rows, () => inner.keep(rows)),
  list: (type) =>
    time(
      `${kind} list ${type}`,
      () => inner.list(type),
      (rows) => rows.length,
    ),
  exclusive: (body) => inner.exclusive(body),
  [Symbol.asyncDispose]: () =>
    time(`${kind} close`, async () => {
      await inner[Symbol.asyncDispose]();
    }),
});

/** A store that's read at one moment too: what every store does, and that. */
const readOver = (
  kind: LabelGiven,
  inner: FactStore<DalboFacts> & Readings<DalboFacts>,
  steps: Steps,
): FactStore<DalboFacts> & Readings<DalboFacts> => ({
  ...storeOf(kind, inner, steps),
  ...readingsOf(kind, inner, steps),
});

/** Every store dalbo opens, its open and all it does timed: SQLite's held write as its write is, Evolu's write within it. */
export const factsTimed = (facts: FactsApart, steps: Steps): FactsApart => {
  const { time } = steps;
  const openJson: Facts["openJson"] = async (judged, as) => {
    const inner = await time(`${JSONL_FS} open`, () => facts.openJson(judged, as));
    return { ...inner, ...readOver(JSONL_FS, inner, steps), ...heldByJson(inner, steps) };
  };
  return {
    ...facts,
    openSqlite: async (judged, author) => {
      const inner = await time("sqlite open", () => facts.openSqlite(judged, author));
      return { ...inner, ...readOver("sqlite", inner, steps), ...heldBySqlite(inner, steps) };
    },
    openJson,
    openPages: pagesOpenedBy(openJson),
    openEvolu: async (judged, as) => {
      const inner = await time("evolu open", () => facts.openEvolu(judged, as));
      return { ...inner, ...storeOf("evolu", inner, steps) };
    },
    open: async (judged, choice) => {
      const inner = await time(`${choice.kind} open`, () => facts.open(judged, choice));
      return { ...inner, ...readOver(choice.kind, inner, steps) };
    },
  };
};
