import { type ShownWords, shownWords } from "dalbo-brands";
import { type DalboFacts, type FactId, type FactOf, FACTS, type StoredOf } from "#src/schema.ts";
import type { Readings, Since } from "#src/stores/readings.ts";
import type { DisposableStore } from "#src/stores/store.ts";

/** What each store by itself gives a command's two calls (slice-033c): its kinds together, and what's been added since. */

type Opened = () => Promise<DisposableStore<DalboFacts> & Readings<DalboFacts>>;

/** Two kinds of few fields: a repo's name, and an agent. */
const named = (
  repoName: "one" | "two",
  atTime: "2026-12-05T23:10:39.894Z" | "2026-01-01T00:00:00.000Z",
): FactOf<DalboFacts, "repoNamed"> => ({
  type: "repoNamed",
  ...FACTS.repoNamed.parse({ repoId: "0123456789ab", atTime, repoName }),
});
const [ONE, TWO] = [
  named("one", "2026-12-05T23:10:39.894Z"),
  named("two", "2026-01-01T00:00:00.000Z"),
];
const AGENT: FactOf<DalboFacts> = {
  type: "agentAdded",
  ...FACTS.agentAdded.parse({
    repoId: "0123456789ab",
    atTime: "2026-12-05T23:10:39.894Z",
    agentName: "agent-a",
    agentKind: "clanker",
  }),
};

/** A store holding a name and an agent. */
const holding = async (opened: Opened) => {
  const store = await opened();
  await store.write([ONE, AGENT]);
  return store;
};

/** The ids of a kind it has now, as a command read them. */
const idsIn = async (
  store: Awaited<ReturnType<Opened>>,
  kind: "repoNamed" | "agentAdded",
): Promise<ReadonlySet<FactId>> => {
  const rows = await store.list(kind);
  return new Set(rows.map(({ id }) => id));
};

type Kind = "repoNamed" | "agentAdded" | "sliceOwnerSet";
/** What a case looks at: a kind's rows, what's been added, or a name found. */
type Part =
  | readonly StoredOf<DalboFacts, Kind>[]
  | Since<DalboFacts, Kind>
  | Since<DalboFacts, Kind>["is"]
  | (typeof ONE)["repoName"];
/** What was found of a store, and what there has to be. */
interface Tried {
  readonly found: readonly Part[];
  readonly wanted: readonly Part[];
}
/** What holds of every store, each given how one is opened: for a store's own `it.each`, which compares the two. */
interface ReadingCase {
  readonly says: ShownWords;
  readonly tried: (opened: Opened) => Promise<Tried>;
}
export const READING_CASES: readonly ReadingCase[] = [
  {
    says: shownWords("reads every kind named, the rows a list gives"),
    tried: async (opened) => {
      await using store = await holding(opened);
      const read = await store.readTogether(["repoNamed", "agentAdded", "sliceOwnerSet"]);
      const names = await store.list("repoNamed");
      const agents = await store.list("agentAdded");
      return {
        found: [read.list("repoNamed"), read.list("agentAdded"), read.list("sliceOwnerSet")],
        wanted: [names, agents, []],
      };
    },
  },
  {
    says: shownWords("reads within a hold of its own too"),
    tried: async (opened) => {
      await using store = await holding(opened);
      const read = await store.exclusive(async () => {
        await store.write([TWO]);
        return store.readTogether(["repoNamed"]);
      });
      return {
        found: read.list("repoNamed").map(({ repoName }) => repoName),
        wanted: [ONE.repoName, TWO.repoName],
      };
    },
  },
  {
    says: shownWords("gives the rows added since, by id: one with an old date is among them"),
    tried: async (opened) => {
      await using store = await holding(opened);
      const known = await idsIn(store, "repoNamed");
      const added = await store.exclusive(async () => {
        await store.write([TWO]);
        return store.addedSince("repoNamed", known);
      });
      return {
        found: [added.is, ...added.rows.map(({ repoName }) => repoName)],
        wanted: ["added", TWO.repoName],
      };
    },
  },
  {
    says: shownWords(
      "waits for a write under way, and has let its lock go: the next write goes in",
    ),
    tried: async (opened) => {
      await using store = await holding(opened);
      await store.writeUnderWayEnds();
      await store.write([TWO]);
      const names = await store.list("repoNamed");
      return {
        found: names.map(({ repoName }) => repoName),
        wanted: [ONE.repoName, TWO.repoName],
      };
    },
  },
  {
    says: shownWords("gives none where there are none"),
    tried: async (opened) => {
      await using store = await holding(opened);
      const known = await idsIn(store, "repoNamed");
      const found = await store.exclusive(() => store.addedSince("repoNamed", known));
      return { found: [found], wanted: [{ is: "added", rows: [] }] };
    },
  },
  {
    says: shownWords("gives every row there is, and says so, where one that was read is gone"),
    tried: async (opened) => {
      await using store = await holding(opened);
      const gone = await idsIn(store, "agentAdded");
      const there = await idsIn(store, "repoNamed");
      const known = new Set([...gone, ...there]);
      const whole = await store.exclusive(() => store.addedSince("repoNamed", known));
      const none = await store.exclusive(() => store.addedSince("sliceOwnerSet", gone));
      const names = await store.list("repoNamed");
      return {
        found: [whole, ...whole.rows.map(({ repoName }) => repoName), none],
        wanted: [{ is: "whole", rows: names }, ONE.repoName, { is: "whole", rows: [] }],
      };
    },
  },
];
